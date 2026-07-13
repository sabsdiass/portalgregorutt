import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { hashPassword } from './password';
import { validateTaxId } from '../common/validators/tax-id';
import {
  AddressInput,
  CountryCode,
  PersonType,
  RegisterBody,
} from './register.dto';

const PERSON_TYPES: PersonType[] = ['INDIVIDUAL', 'COMPANY'];
const COUNTRY_CODES: CountryCode[] = ['ES', 'BR'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9\s-]{6,20}$/;

interface ValidatedAddress {
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postalCode: string;
  countryCode: CountryCode;
}

@Injectable()
export class RegisterService {
  constructor(private readonly prisma: PrismaService) {}

  async register(body: RegisterBody) {
    const data = this.validate(body);

    const existing = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new ConflictException('Email ya registrado');
    }

    if (data.personType === 'INDIVIDUAL' && data.taxId) {
      const dup = await this.prisma.user.findUnique({ where: { personalTaxId: data.taxId } });
      if (dup) throw new ConflictException('Identificador fiscal ya registrado');
    }
    if (data.personType === 'COMPANY' && data.taxId) {
      const dup = await this.prisma.client.findUnique({ where: { taxId: data.taxId } });
      if (dup) throw new ConflictException('Identificador fiscal de empresa ya registrado');
    }

    const userAddress = await this.prisma.address.create({
      data: {
        line1: data.address.line1,
        line2: data.address.line2,
        city: data.address.city,
        region: data.address.region,
        postalCode: data.address.postalCode,
        countryCode: data.address.countryCode,
      },
    });

    let clientId: string | null = null;
    if (data.personType === 'COMPANY' && data.company) {
      const companyAddress = await this.prisma.address.create({
        data: {
          line1: data.company.address.line1,
          line2: data.company.address.line2,
          city: data.company.address.city,
          region: data.company.address.region,
          postalCode: data.company.address.postalCode,
          countryCode: data.company.address.countryCode,
        },
      });
      const client = await this.prisma.client.create({
        data: {
          businessName: data.company.businessName,
          taxId: data.taxId,
          countryCode: data.countryCode,
          contactEmail: data.email,
          phone: null,
          addressId: companyAddress.id,
          status: 'ACTIVE',
        },
      });
      clientId = client.id;
    }

    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        passwordHash: hashPassword(data.password),
        firstName: data.firstName,
        lastName: data.lastName,
        role: 'CLIENTE',
        status: 'PENDING',
        personType: data.personType,
        countryCode: data.countryCode,
        personalTaxId: data.personType === 'INDIVIDUAL' ? data.taxId : null,
        mobilePhone: data.mobilePhone,
        addressId: userAddress.id,
        clientId,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        personType: true,
        countryCode: true,
      },
    });

    return {
      user: { ...user, name: `${user.firstName} ${user.lastName}`.trim() },
      message: 'Registro recibido. Tu cuenta queda pendiente de activacion por un administrador.',
    };
  }

  private validate(body: RegisterBody) {
    const email = (body.email ?? '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) throw new BadRequestException('Email invalido');

    const password = body.password ?? '';
    if (password.length < 8) throw new BadRequestException('La contrasena debe tener al menos 8 caracteres');

    const firstName = (body.firstName ?? '').trim();
    const lastName = (body.lastName ?? '').trim();
    if (!firstName || !lastName) throw new BadRequestException('Nombre y apellidos requeridos');
    if (firstName.length > 80 || lastName.length > 80) {
      throw new BadRequestException('Nombre o apellidos demasiado largos');
    }

    const personType = body.personType;
    if (!personType || !PERSON_TYPES.includes(personType)) {
      throw new BadRequestException('personType debe ser INDIVIDUAL o COMPANY');
    }

    const countryCode = body.countryCode;
    if (!countryCode || !COUNTRY_CODES.includes(countryCode)) {
      throw new BadRequestException('countryCode debe ser ES o BR');
    }

    const mobilePhone = (body.mobilePhone ?? '').trim();
    if (!PHONE_RE.test(mobilePhone)) throw new BadRequestException('Telefono movil invalido');

    const rawTaxId = (body.taxId ?? '').trim();
    if (!rawTaxId) throw new BadRequestException('Identificador fiscal requerido');
    const taxValidation = validateTaxId(rawTaxId, countryCode, personType);
    if (!taxValidation.valid) {
      throw new BadRequestException(taxValidation.message ?? 'Identificador fiscal invalido');
    }
    const taxId = rawTaxId.toUpperCase().replace(/[\s-]/g, '');

    const address = this.validateAddress(body.address, countryCode, 'address');

    let company: { businessName: string; address: ValidatedAddress } | null = null;
    if (personType === 'COMPANY') {
      const businessName = (body.company?.businessName ?? '').trim();
      if (!businessName) throw new BadRequestException('Nombre de la empresa requerido');
      if (businessName.length > 200) throw new BadRequestException('Nombre de la empresa demasiado largo');
      const companyAddress = this.validateAddress(body.company?.address, countryCode, 'company.address');
      company = { businessName, address: companyAddress };
    }

    return {
      email,
      password,
      firstName,
      lastName,
      personType,
      countryCode,
      mobilePhone,
      taxId,
      address,
      company,
    };
  }

  private validateAddress(
    raw: AddressInput | undefined,
    countryCode: CountryCode,
    fieldName: string,
  ): ValidatedAddress {
    if (!raw) throw new BadRequestException(`${fieldName} requerida`);
    const line1 = (raw.line1 ?? '').trim();
    const city = (raw.city ?? '').trim();
    const postalCode = (raw.postalCode ?? '').trim();
    const line2 = (raw.line2 ?? '').toString().trim() || null;
    const region = (raw.region ?? '').toString().trim() || null;

    if (!line1) throw new BadRequestException(`${fieldName}.line1 requerida`);
    if (!city) throw new BadRequestException(`${fieldName}.city requerida`);
    if (!postalCode) throw new BadRequestException(`${fieldName}.postalCode requerido`);

    if (countryCode === 'ES' && !/^[0-9]{5}$/.test(postalCode)) {
      throw new BadRequestException(`${fieldName}.postalCode debe ser 5 digitos para ES`);
    }
    if (countryCode === 'BR' && !/^[0-9]{8}$/.test(postalCode.replace(/-/g, ''))) {
      throw new BadRequestException(`${fieldName}.postalCode debe ser 8 digitos para BR`);
    }

    return { line1, line2, city, region, postalCode, countryCode };
  }
}
