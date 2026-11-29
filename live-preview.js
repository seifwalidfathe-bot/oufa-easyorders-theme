/**
 * OUFA Live Preview Server
 * Simulates Easy Orders Storefront Runtime with LiquidJS
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const { Liquid } = require('liquidjs');

const app = express();
const PORT = process.env.PORT || 4040;
const THEME_DIR = path.join(__dirname, 'theme');
const SECTIONS_DIR = path.join(THEME_DIR, 'sections');
const HOME_SECTIONS_DIR = path.join(THEME_DIR, 'home-sections');

// Initialize LiquidJS engine
const engine = new Liquid({
  root: [SECTIONS_DIR, HOME_SECTIONS_DIR],
  extname: '.liquid',
  cache: false,
  strictFilters: false,
  strictVariables: false,
});

// Register raw and custom filters used in Easy Orders
engine.registerFilter('raw', v => v);
engine.registerFilter('strip_html', v => (v ? String(v).replace(/<[^>]*>/g, '') : ''));

// Read merchant configuration & theme data
function getThemeData() {
  try {
    return JSON.parse(fs.readFileSync(path.join(THEME_DIR, 'theme-data.json'), 'utf8'));
  } catch (e) {
    return {};
  }
}

function getConfig() {
  try {
    return JSON.parse(fs.readFileSync(path.join(THEME_DIR, 'config.json'), 'utf8'));
  } catch (e) {
    return {};
  }
}

// Verified OUFA Catalog
const PRODUCTS = [
  {
    id: "prod_ogs_95",
    name: "باكدج الـ OG's",
    slug: "ogs-package",
    price: 95,
    sale_price: null,
    thumb: "",
    images: [],
    description: "4 ساندوتشات لوكس (جبنة رومي، جبنة سبريد كريمي، لانشون) + ديزيرت (شيكولاتة / حلاوة / مربى) + فاكهة اليوم + درينك من اختيارك.",
    product_theme_data: {
      custom_badge_title: "الأكثر طلباً",
      box_inclusions: "4 ساندوتشات لوكس + ديزيرت + فاكهة اليوم + درينك من اختيارك",
      drink_info: "آيس كوفي أو عصير فريش مشمول مجاناً، أو آيس موكا (+10 ج.م)",
      can_remove_dessert: false
    }
  },
  {
    id: "prod_kido_130",
    name: "بوكس الـ Kido للأطفال",
    slug: "kido-box",
    price: 130,
    sale_price: null,
    thumb: "",
    images: [],
    description: "باكدجينج مخصوص للأطفال + لعبة أطفال هدية + ديزيرت إضافي (3 ساندوتشات لوكس: رومي، جبنة سبريد، لانشون + فاكهة اليوم + درينك).",
    product_theme_data: {
      custom_badge_title: "للأطفال والمدارس",
      box_inclusions: "باكدجينج كيدز مخصوص + لعبة أطفال + ديزيرت إضافي + 3 ساندوتشات",
      drink_info: "مشروب مشمول + إمكانية إزالة الديزيرت (-15 ج.م)",
      can_remove_dessert: true
    }
  },
  {
    id: "prod_toasty_180",
    name: "بوكس الـ Toasty",
    slug: "toasty-box",
    price: 180,
    sale_price: null,
    thumb: "",
    images: [],
    description: "3 توست: تركي أو سلامي على جبنة كريمي وكابوتشا، شيدر، وميكس شيكولاتة على بينت بتر + فاكهة اليوم + درينك من اختيارك.",
    product_theme_data: {
      custom_badge_title: "ميكس التوست",
      box_inclusions: "3 توست مشكل (تركي/سلامي، شيدر، شيكولاتة بينت بتر) + فاكهة + درينك",
      drink_info: "آيس كوفي أو عصير مشمول، أو آيس موكا (+10 ج.م)",
      can_remove_dessert: false
    }
  },
  {
    id: "prod_standard_180",
    name: "بوكس OUFA Standard",
    slug: "oufa-standard-box",
    price: 180,
    sale_price: null,
    thumb: "",
    images: [],
    description: "كرواسون محشي شيدر وكابوتشا وتركي وجبنة سبريد كريمي + فاكهة اليوم + درينك من اختيارك.",
    product_theme_data: {
      custom_badge_title: "كرواسون لوكس",
      box_inclusions: "كرواسون محشي شيدر وتركي وجبنة كريمي + فاكهة اليوم + درينك",
      drink_info: "آيس كوفي أو عصير مشمول + إمكانية إزالة الديزيرت (-15 ج.م)",
      can_remove_dessert: true
    }
  }
];

const CATEGORIES = [
  { name: "منيو البوكسات", slug: "breakfast-boxes", thumb: "" },
  { name: "الاشتراك الأسبوعي", slug: "weekly-subscription", thumb: "" },
  { name: "المشروبات الصباحية", slug: "drinks", thumb: "" }
];

// Serve static assets
app.get('/style.css', (req, res) => {
  res.type('text/css').send(fs.readFileSync(path.join(THEME_DIR, 'style.css'), 'utf8'));
});

app.get('/script.js', (req, res) => {
  res.type('application/javascript').send(fs.readFileSync(path.join(THEME_DIR, 'script.js'), 'utf8'));
});

// HTML shell builder
function wrapPage(title, bodyHtml, options = {}) {
  const themeData = getThemeData();
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | OUFA Breakfast Zagazig</title>
  <link rel="stylesheet" href="/style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    /* Demo Navigation Pill Bar */
    .oufa-preview-bar {
      background: #3E2328;
      color: #FFF9F2;
      font-size: 0.8rem;
      padding: 0.4rem 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 1000;
      border-bottom: 2px solid #F1CC5E;
    }
    .oufa-preview-links {
      display: flex;
      gap: 0.75rem;
    }
    .oufa-preview-links a {
      color: #F1CC5E;
      text-decoration: none;
      font-weight: 700;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      background: rgba(241, 204, 94, 0.15);
    }
    .oufa-preview-links a:hover {
      background: #F1CC5E;
      color: #3E2328;
    }
  </style>
</head>
<body>
  <div class="oufa-preview-bar">
    <span>✨ معاينة حية لقالب OUFA الرسمي (Easy Orders)</span>
    <div class="oufa-preview-links">
      <a href="/">الرئيسية</a>
      <a href="/products/ogs-package">بوكس الـ OG's (95)</a>
      <a href="/products/kido-box">بوكس الـ Kido (130)</a>
      <a href="/products/oufa-standard-box">بوكس Standard (180)</a>
      <a href="/thanks">صفحة الشكر والديبوزيت</a>
      <a href="/invoice">الفاتورة</a>
    </div>
  </div>
  ${bodyHtml}
  <script src="/script.js"></script>
</body>
</html>`;
}

// 1. Homepage Route
app.get('/', async (req, res) => {
  const theme_data = getThemeData();
  const config = getConfig();

  const headerHtml = await engine.renderFile('header', {
    store_name: "OUFA",
    logo: "",
    categories: CATEGORIES,
    announcement_config: config.announcement_bar,
    cart_count: 1,
    theme_data
  });

  const sliderHtml = await engine.renderFile('slider', {
    slides: [],
    theme_data
  });

  const categoriesHtml = await engine.renderFile('categories', {
    categories: CATEGORIES,
    theme_data
  });

  const productsHtml = await engine.renderFile('home-products-grid', {
    products: PRODUCTS,
    currency: "ج.م",
    section_title: "بوكسات فطار OUFA اليومية",
    theme_data
  });

  const subConfig = JSON.parse(fs.readFileSync(path.join(HOME_SECTIONS_DIR, 'weekly-subscription/config.json'), 'utf8'));
  const subSectionData = {};
  subConfig.section_schema.forEach(s => subSectionData[s.name] = s.default);

  const subHtml = await engine.renderFile(path.join(HOME_SECTIONS_DIR, 'weekly-subscription/template.liquid'), {
    section_data: subSectionData,
    theme_data
  });

  const reelsHtml = await engine.renderFile(path.join(HOME_SECTIONS_DIR, 'instagram-reels/template.liquid'), {
    section_data: {
      badge: "ريلز الصباح • @oufa.89",
      title: "شوف بوكسات OUFA على الطبيعة",
      subtitle: "فيديوهات فتح البوكسات وتفاصيل التغليف الفريش بشريطة صفرا من حسابنا على إنستجرام.",
      instagram_handle: "oufa.89"
    },
    theme_data
  });

  const reviewsHtml = await engine.renderFile('reviews', {
    reviews: [
      {
        rating: 5,
        user_name: "عميلة أوفا في الزقازيق",
        comment: "أحلى وأطعم كرواسون وآيس موكا دوقته بجد، الفيلينج اللي جواه خطير والآيس موكا ريتش موت وباين عليه النضافة وإن الحاجات متعوب عليها."
      },
      {
        rating: 5,
        user_name: "@_khlffy_",
        comment: "نضافة 100% ده طبعاً غير الطعم في حتة تانية. كل حاجة فريش والحاجة واخدة حقها بجد والآيس موكا بووووووم."
      },
      {
        rating: 5,
        user_name: "@hager.lotfyy",
        comment: "فطار كامل متكامل الوجبة الغذائية وكواليتي أعلى جودة، أشطر بنات والله جربوه."
      },
      {
        rating: 5,
        user_name: "@nvdaa_alyyy",
        comment: "I am so proud of you all — keep it up. The taste is amazing and the quality is excellent."
      }
    ],
    reviews_count: 4,
    average_rating_display: "5.0",
    theme_data
  });

  const bulkConfig = JSON.parse(fs.readFileSync(path.join(HOME_SECTIONS_DIR, 'bulk-orders/config.json'), 'utf8'));
  const bulkSectionData = {};
  bulkConfig.section_schema.forEach(s => bulkSectionData[s.name] = s.default);

  const bulkHtml = await engine.renderFile(path.join(HOME_SECTIONS_DIR, 'bulk-orders/template.liquid'), {
    section_data: bulkSectionData,
    theme_data
  });

  const footerHtml = await engine.renderFile('footer', {
    store_name: "OUFA",
    logo: "",
    year: 2026,
    show_powered: true,
    theme_data
  });

  const fullHtml = wrapPage("الرئيسية", headerHtml + sliderHtml + categoriesHtml + productsHtml + subHtml + reelsHtml + reviewsHtml + bulkHtml + footerHtml);
  res.send(fullHtml);
});

// 2. Product Detail Page
app.get('/products/:slug', async (req, res) => {
  const theme_data = getThemeData();
  const product = PRODUCTS.find(p => p.slug === req.params.slug) || PRODUCTS[0];

  const headerHtml = await engine.renderFile('header', {
    store_name: "OUFA",
    logo: "",
    categories: CATEGORIES,
    cart_count: 1,
    theme_data
  });

  const breadcrumbsHtml = await engine.renderFile('breadcrumbs', {
    categories: [{ name: "بوكسات الفطار", slug: "breakfast-boxes" }],
    product_name: product.name,
    home_text: "الرئيسية"
  });

  const galleryHtml = await engine.renderFile('gallery', {
    images: product.images,
    mainImage: product.thumb,
    product_name: product.name,
    theme_data
  });

  const detailsHtml = await engine.renderFile('product-details', {
    product_name: product.name,
    price: product.price,
    sale_price: product.sale_price,
    currency: "ج.م",
    rating: 0,
    reviews_count: 0,
    product_id: product.id,
    theme_data,
    product_theme_data: product.product_theme_data
  });

  const descHtml = await engine.renderFile('product-description', {
    description: `<p>${product.description}</p>`,
    description_label: "تفاصيل ومكونات البوكس",
    policies: [],
    theme_data
  });

  const fixedBuyHtml = await engine.renderFile('fixed-buy-button', {
    product_name: product.name,
    price: product.price,
    sale_price: product.sale_price,
    currency: "ج.م",
    thumb: product.thumb,
    quantity: 1,
    buy_now_text: "اطلب البوكس دلوقتي",
    theme_data
  });

  const relatedHtml = await engine.renderFile('related-products', {
    products: PRODUCTS.filter(p => p.id !== product.id),
    currency: "ج.م",
    section_title: "بوكسات فطار تانية هتعجبك",
    theme_data
  });

  const reviewsHtml = await engine.renderFile('reviews', {
    reviews: [
      {
        rating: 5,
        user_name: "عميلة أوفا في الزقازيق",
        comment: "أحلى وأطعم كرواسون وآيس موكا دوقته بجد، الفيلينج اللي جواه خطير والآيس موكا ريتش موت وباين عليه النضافة وإن الحاجات متعوب عليها."
      },
      {
        rating: 5,
        user_name: "@_khlffy_",
        comment: "نضافة 100% ده طبعاً غير الطعم في حتة تانية. كل حاجة فريش والحاجة واخدة حقها بجد والآيس موكا بووووووم."
      }
    ],
    reviews_count: 2,
    average_rating_display: "5.0",
    theme_data
  });

  const footerHtml = await engine.renderFile('footer', {
    store_name: "OUFA",
    year: 2026,
    show_powered: true,
    theme_data
  });

  const pageContent = `
    <main class="oufa-pdp-main" style="padding-bottom: 90px;">
      ${breadcrumbsHtml}
      <div class="oufa-container" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 2rem; margin-top: 1rem;">
        <div class="oufa-pdp-gallery-col">${galleryHtml}</div>
        <div class="oufa-pdp-info-col">${detailsHtml}${descHtml}</div>
      </div>
      ${reviewsHtml}
      ${relatedHtml}
    </main>
    ${fixedBuyHtml}
    ${footerHtml}
  `;

  res.send(wrapPage(product.name, headerHtml + pageContent));
});

// 3. Thank-You Page
app.get('/thanks', async (req, res) => {
  const theme_data = getThemeData();

  const headerHtml = await engine.renderFile('header', {
    store_name: "OUFA",
    cart_count: 0,
    theme_data
  });

  // Sample order matching self check: OG's (95 EGP)
  const order = {
    total_cost: 95,
    full_name: "أحمد مصطفى",
    phone: "01099887766",
    address: "حي الزهور، الزقازيق"
  };

  const thanksHtml = await engine.renderFile('thanks', {
    thanks_title: "شكراً لطلبك من OUFA! 🎉",
    thanks_message: "أوردرك اتسجل عندنا بنجاح، وخطوة واحدة بس باقية لتأكيد الحجز الصباحي.",
    show_home_button: true,
    go_home_text: "العودة للرئيسية",
    order,
    currency: "ج.م",
    theme_data
  });

  const footerHtml = await engine.renderFile('footer', {
    store_name: "OUFA",
    year: 2026,
    theme_data
  });

  res.send(wrapPage("شكراً لطلبك", headerHtml + thanksHtml + footerHtml));
});

// 4. Order Invoice Page
app.get('/invoice', async (req, res) => {
  const theme_data = getThemeData();

  const headerHtml = await engine.renderFile('header', {
    store_name: "OUFA",
    cart_count: 0,
    theme_data
  });

  const order = {
    full_name: "سارة إبراهيم",
    phone: "01234567890",
    email: "sara@example.com",
    address: "شارع القومية، الزقازيق، الشرقية",
    payment_method: "فودافون كاش (ديبوزيت 30%) + كاش عند الاستلام",
    status_label: "تم تأكيد تسجيل الطلب",
    created_at: "2026-11-29 08:30 م",
    cost: 180,
    shipping_cost: 25,
    total_cost: 205,
    is_digital: false,
    cart_items: [
      {
        name: "بوكس OUFA Standard",
        thumb: "",
        quantity: 1,
        price: 180,
        total: 180,
        variants: "مع آيس موكا (+10 ج.م)"
      }
    ]
  };

  const invoiceHtml = await engine.renderFile('order-invoice', {
    order,
    currency: "ج.م",
    store_name: "OUFA",
    logo: "",
    tracking_link: "https://oufa.myeasyorders.com/orders/track/12345",
    order_notes: [
      { note: "تم استلام الطلب وتأكيد الديبوزيت على فودافون كاش", created_at: "08:35 م" }
    ],
    theme_data
  });

  const footerHtml = await engine.renderFile('footer', {
    store_name: "OUFA",
    year: 2026,
    theme_data
  });

  res.send(wrapPage("فاتورة الطلب", headerHtml + invoiceHtml + footerHtml));
});

app.listen(PORT, () => {
  console.log(`OUFA Live Preview running at http://localhost:${PORT}`);
});
