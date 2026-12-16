import nodemailer from 'nodemailer';
export function mailConfigured(){return Boolean(process.env.SMTP_HOST&&process.env.MAIL_FROM);}
export async function sendMail(to,subject,text){
 if(!mailConfigured())throw new Error('Email is not configured');
 const port=Number(process.env.SMTP_PORT||587);
 const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port,secure:port===465,requireTLS:port!==465,...(process.env.SMTP_USER?{auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD}}:{})});
 await transport.sendMail({from:process.env.MAIL_FROM,to,subject,text});
}
