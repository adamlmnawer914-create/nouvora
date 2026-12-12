import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_FAQS = [
  {
    q: "كيفاش كيخدم مجفف الأحذية NUVORA؟",
    a: "الجهاز كيوزع الهواء الدافئ عبر أنبوبين مخصصين داخل الأحذية، مع لوحة تحكم رقمية ومؤقت زمني كتختار فيه المدة المناسبة.",
  },
  {
    q: "كيفاش نستعملو؟",
    a: "1) ركّب الجهاز في الكهرباء. 2) حط كل أنبوب داخل فردة من الصباط. 3) اضغط مطوّلاً على زر التشغيل واختر المدة الزمنية من لوحة التحكم.",
  },
  {
    q: "شحال الثمن ديالو؟",
    a: "الثمن هو 299 درهم مغربي فقط للوحدة.",
  },
  {
    q: "كيفاش نقدر نطلب المنتج؟",
    a: "عمر استمارة الطلب أسفل الصفحة بالاسم الكامل، رقم الهاتف، المدينة، والعنوان، وغادي يتواصل معاك فريق التأكيد.",
  },
  {
    q: "كيفاش كيكون الدفع؟",
    a: "الدفع عند الاستلام (Cash on Delivery) — ما كتخلص والو حتى كيوصل عندك الطلب.",
  },
  {
    q: "شنو كيوقع من بعد ما كنصيفط الطلب؟",
    a: "كيتم تسجيل الطلب ديالك وإرساله للتأكيد عبر شريكنا اللوجستي، ومن بعد كيتواصل معاك المكلف بالتأكيد قبل التوصيل.",
  },
  {
    q: "شنو هي سياسة الضمان والاستبدال؟",
    a: "في حالة وجود أي عيب مصنعي عند الاستلام، يمكنك التواصل مع خدمة العملاء عبر الهاتف أو البريد الإلكتروني الموجود في أسفل الصفحة.",
  },
];

async function main() {
  await prisma.productConfig.upsert({
    where: { id: "nuvora-shoe-dryer" },
    update: {},
    create: {
      id: "nuvora-shoe-dryer",
      name: "مجفف الأحذية الكهربائي متعدد الوظائف",
      sellingPrice: 299,
      productCost: 125,
      confirmationFee: 8,
      packagingFee: 6,
      deliveryFee: 34,
      codplusMarketplaceId: "7d9f601e-795f-48aa-a82b-82b9860f602f",
      isActive: true,
    },
  });

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {
      brandName: "NOUVORA",
      supportPhone: "+212 642-394756",
      supportEmail: "support@nouvora.ma",
      supportWhatsapp: "+212642394756",
    },
    create: {
      id: "default",
      brandName: "NUVORA",
      heroHeadline: "صباطك باقي رطب؟ الحل عندنا!",
      heroSubheadline:
        "مجفف الأحذية الكهربائي من NUVORA كينشف الصباط بسرعة، بأمان، وبلا ما يخسر الشكل ديالو. مثالي للشتاء والرياضة والاستعمال اليومي.",
      supportPhone: "+212 642-394756",
      supportEmail: "support@nouvora.ma",
      supportWhatsapp: "+212642394756",
      faqJson: JSON.stringify(DEFAULT_FAQS),
    },
  });

  const adminEmail = process.env.ADMIN_EMAIL || "admin@nuvora.ma";
  const adminPassword = process.env.ADMIN_PASSWORD || "NuvoraAdmin2026!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "مدير NUVORA",
      passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  console.log("Seeded NUVORA database successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
