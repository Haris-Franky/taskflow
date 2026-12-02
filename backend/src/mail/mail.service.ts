import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: config.get<string>('MAIL_HOST', 'localhost'),
      port: Number(config.get('MAIL_PORT', 1025)),
      secure: false,
    });
  }

  async sendPasswordReset(to: string, firstName: string, link: string) {
    await this.transporter.sendMail({
      from: '"TaskFlow" <no-reply@taskflow.local>',
      to,
      subject: 'Réinitialisation de votre mot de passe',
      html: `
        <p>Bonjour ${firstName},</p>
        <p>Cliquez sur le lien ci-dessous pour choisir un nouveau mot de passe (valable 1 heure) :</p>
        <p><a href="${link}">${link}</a></p>
        <p>Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p>`,
    });
  }
}