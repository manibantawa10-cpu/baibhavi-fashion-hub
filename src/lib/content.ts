export const contentDefaults = {
  "logo": "/images/logo.svg",
  "heroEyebrow": "THE EVERYDAY EDIT",
  "heroButton": "Explore collection",
  "categoryEyebrow": "FIND YOUR STYLE",
  "categoryTitle": "Shop by category",
  "deliveryTitle": "Nationwide delivery",
  "deliveryText": "Across Nepal",
  "returnTitle": "Returns & exchanges",
  "returnText": "Within 3 days of delivery",
  "paymentTitle": "Payment options",
  "paymentText": "Cash on Delivery available",
  "footerText": "Everyday elegance. Affordable fashion.",
  "footerDelivery": "Delivery across Nepal",
  "footerReturns": "Returns within 3 days",
  "shopAddress": "Kathmandu, Bagmati Province, Nepal",
  "shopDescription": "Visit our physical store and explore our latest fashion collections.",
  "directionsUrl": "https://maps.app.goo.gl/YXVphcg4EbRH1xoZ6",
  "mapUrl": "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d220.81563587178508!2d85.3311508!3d27.6848441!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39eb19bf04e5e5ab%3A0xf5230c59dfa4ad8a!2sM8MJ%2BWFQ%2C%20Kathmandu%2C%20Bagmati%20Province%2044600!5e0!3m2!1sen!2snp!4v1797003276702!5m2!1sen!2snp",
  "phone": "",
  "whatsappNumber": "",
  "email": "",
  "hours": "",
  "facebook": "",
  "instagram": "",
  "tiktok": "",
  "about": "",
  "faq": "",
  "delivery": "",
  "privacy": ""
};
export type Content = typeof contentDefaults;
export function mergeContent(value: unknown): Content {
  const result = {...contentDefaults};
  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>;
    for (const key of Object.keys(result) as (keyof Content)[]) {
      if (typeof source[key] === "string") result[key] = source[key];
    }
  }
  return result;
}
