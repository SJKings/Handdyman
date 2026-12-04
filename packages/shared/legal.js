'use strict';
/**
 * Contact details and the privacy policy, shared by the website (/privacy) and the app (Privacy screen)
 * so both always show the same text. Edit here, then redeploy the website and rebuild the app.
 */

const CONTACT = {
  email: 'handdymanspace@gmail.com',
  website: 'https://handdyman.space',
  privacyUrl: 'https://handdyman.space/privacy'
};

const PRIVACY = {
  title: 'Privacy Policy',
  updated: '4 December 2026',
  intro: [
    'Handdyman (“we”, “us”) connects people in Nigeria with independent handymen and tradespeople (“pros”). This policy explains what personal data we collect when you use the Handdyman app and the website at handdyman.space, why we collect it, who we share it with and the choices you have.',
    'You do not need an account to use Handdyman. We only ask for the details a pro needs to do your job. We process personal data in line with the Nigeria Data Protection Act 2023.'
  ],
  sections: [
    {
      title: '1. What we collect',
      paragraphs: ['When you book a service, through the app, the website or by phone, we collect:'],
      bullets: [
        'Your name and phone number.',
        'The address and area where the work is needed.',
        'Booking details: the service and jobs you choose, the day and arrival window, your payment preference (pay after the job or online), any offer code and any notes you add for the pro.',
        'Your booking code and the status history of the booking (for example assigned, on the way, done or cancelled).'
      ],
      after: [
        'When you apply to work as a pro on the website, we collect your name, phone number, trade and area.',
        'When you look up a booking, you enter your booking code and the last 4 digits of your phone number. We use them only to find your booking and do not store them again.',
        'Like most online services, our hosting provider automatically records basic technical information such as IP address, device and browser type, and the time of each request. We use it only to keep the service running and secure.',
        'We do not use advertising, analytics or tracking tools, we do not access your location, contacts, camera or photos, and the app and website do not set cookies for customers.'
      ]
    },
    {
      title: '2. How we use your data',
      bullets: [
        'To create and manage your booking and give you a booking code.',
        'To match you with a suitable pro and let them reach you and find your address.',
        'To contact you about your booking by phone, SMS or WhatsApp, for example to confirm, reschedule or resend your booking code.',
        'To arrange payment when you choose to pay online.',
        'To give customer support, handle complaints and keep records of the work done.',
        'To review pro applications.',
        'To prevent fraud and misuse and keep our service secure.'
      ],
      after: ['We rely on the need to perform the service you asked for and on our legitimate interest in running a safe, reliable service. We will ask for your consent before using your data for anything else, such as marketing messages.']
    },
    {
      title: '3. Who we share it with',
      bullets: [
        'The pro assigned to your booking, who receives your name, phone number, address and job details so they can do the work.',
        'Service providers who run parts of Handdyman for us, only for that purpose: Vercel (website and app hosting), Neon (database), and, when used, our SMS provider and our online payment provider.',
        'Authorities, where the law requires it or to protect the safety of our customers, pros or the public.'
      ],
      after: ['We never sell your personal data and we do not share it for advertising.']
    },
    {
      title: '4. Where your data is stored',
      paragraphs: ['Our hosting and database providers may store and process data on servers outside Nigeria, including in the United States and the European Union. When this happens we rely on their contractual and security safeguards to protect your data as required by Nigerian law.']
    },
    {
      title: '5. How long we keep it',
      bullets: [
        'Booking records: up to 2 years after the booking, for support, records and disputes, then deleted.',
        'Pro applications: up to 12 months if the application does not go ahead.',
        'Technical logs: kept by our hosting provider for a short period, usually days to weeks.'
      ],
      after: ['You can ask us to delete your data sooner (see section 7).']
    },
    {
      title: '6. How we protect it',
      paragraphs: ['All traffic to the app and website is encrypted (HTTPS). Booking details can only be opened with the booking code together with the last 4 digits of the phone number used to book. Our admin system is protected by a password and only authorised staff can use it.']
    },
    {
      title: '7. Your rights',
      paragraphs: ['You can ask us to:'],
      bullets: [
        'Give you a copy of the personal data we hold about you.',
        'Correct anything that is wrong.',
        'Delete your data, or stop or limit how we use it.',
        'Withdraw any consent you have given.'
      ],
      after: [
        'Email us at handdymanspace@gmail.com with your booking code or the phone number you booked with, so we can find your records and confirm they are yours. We reply within 30 days.',
        'If you are not happy with our answer, you can complain to the Nigeria Data Protection Commission (NDPC).'
      ]
    },
    {
      title: '8. Children',
      paragraphs: ['Handdyman is for adults. Bookings must be made by someone aged 18 or over, and we do not knowingly collect data from children.']
    },
    {
      title: '9. Changes to this policy',
      paragraphs: ['We may update this policy when our service changes. We will change the date at the top, and for important changes we will show a notice in the app or on the website.']
    },
    {
      title: '10. Contact us',
      paragraphs: ['For any question about this policy or your data, email handdymanspace@gmail.com or visit handdyman.space.']
    }
  ]
};

module.exports = { CONTACT, PRIVACY };
