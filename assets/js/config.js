/*
  Configuration for contact form integrations.
  Fill either EmailJS credentials or a Formspree endpoint.

  For EmailJS:
    - Sign up at https://www.emailjs.com/
    - Create an email service and template that sends to amandashiromani40@gmail.com
    - Put your user ID, service ID and template ID below.

  For Formspree:
    - Create a form at https://formspree.io/ and copy the endpoint URL.
    - Set FORMSPREE_ENDPOINT to that URL.

  Leave values as empty strings if you don't want to use that provider yet.
*/
window.SITE_CONFIG = {
  EMAILJS: {
    USER_ID: '', // e.g. 'user_xxx'
    SERVICE_ID: '', // e.g. 'service_xxx'
    TEMPLATE_ID: '' // e.g. 'template_xxx'
  },
  FORMSPREE_ENDPOINT: '' // e.g. 'https://formspree.io/f/your-id'
};
