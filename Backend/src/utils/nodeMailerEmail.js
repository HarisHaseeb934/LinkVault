import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.ethereal.email",
  port: 587,
  auth: {
    user: "evangeline11@ethereal.email",
    pass: "VWQUgt2vAxtXyaxHmP",
  },
});

export const sendMail = async ({ to, subject, html }) => {
  const info = await transporter.sendMail({
    from: "evangeline11@ethereal.email",
    to,
    subject,
    html,
  });
  // console.log(info);
};
