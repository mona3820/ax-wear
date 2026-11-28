import React, { useEffect, useRef, useState } from 'react';
import { Callout, Closing, Facts, FileCard, Paragraph, useLocalState } from './instinct-shim';
import hero from './photos/ax-hero.jpg';
import logo from './photos/ax-logo-crop.png';
import teeBlack from './photos/ax-tee-black.jpg';
import teeWhite from './photos/ax-tee-white.jpg';
import hoodieBlack from './photos/ax-hoodie-black.jpg';
import sweatpants from './photos/ax-sweatpants.jpg';
import longsleeveGrey from './photos/ax-longsleeve-grey.jpg';
import cap from './photos/ax-cap.jpg';

const upper = '50% 22%';
const garmentSizes = ['S', 'M', 'L', 'XL'];

type Detail = { label: string; value: string };

type Product = {
    number: number;
    title: string;
    meta: string;
    price: number;
    photo: string;
    alt: string;
    position?: string;
    note: string;
    details: Detail[];
    sizes: string[];
    cat: string;
};

const products: Product[] = [
    {
        number: 1,
        title: 'Essential Oversized Tee',
        cat: 'Tees',
        meta: 'Black',
        price: 450,
        photo: teeBlack,
        alt: 'Model wearing the black Essential Oversized Tee',
        position: upper,
        note: 'Heavyweight cotton, boxy cut, dropped shoulders.',
        details: [{ label: 'Fabric', value: '240 GSM cotton' }, { label: 'Fit', value: 'Oversized' }],
        sizes: garmentSizes,
    },
    {
        number: 2,
        title: 'Essential Oversized Tee',
        cat: 'Tees',
        meta: 'Off-White',
        price: 450,
        photo: teeWhite,
        alt: 'Model wearing the off-white Essential Oversized Tee',
        position: upper,
        note: 'Heavyweight cotton, boxy cut, dropped shoulders.',
        details: [{ label: 'Fabric', value: '240 GSM cotton' }, { label: 'Fit', value: 'Oversized' }],
        sizes: garmentSizes,
    },
    {
        number: 3,
        title: 'Signature Hoodie',
        cat: 'Hoodies',
        meta: 'Black',
        price: 850,
        photo: hoodieBlack,
        alt: 'Model wearing the black Signature Hoodie',
        position: upper,
        note: 'Brushed fleece, double-layer hood, kangaroo pocket.',
        details: [{ label: 'Fabric', value: '400 GSM fleece' }, { label: 'Fit', value: 'Oversized' }],
        sizes: garmentSizes,
    },
    {
        number: 4,
        title: 'Signature Sweatpants',
        cat: 'Bottoms',
        meta: 'Black',
        price: 750,
        photo: sweatpants,
        alt: 'Model wearing the black Signature Sweatpants',
        position: '50% 12%',
        note: 'Relaxed straight leg, elastic waist, pairs with the Signature Hoodie.',
        details: [{ label: 'Fabric', value: '400 GSM fleece' }, { label: 'Fit', value: 'Relaxed' }],
        sizes: garmentSizes,
    },
    {
        number: 5,
        title: 'Heritage Long Sleeve',
        cat: 'Tees',
        meta: 'Heather Grey',
        price: 550,
        photo: longsleeveGrey,
        alt: 'Model wearing the heather grey Heritage Long Sleeve',
        position: upper,
        note: 'Soft marl knit, ribbed cuffs, everyday layer.',
        details: [{ label: 'Fabric', value: '220 GSM marl knit' }, { label: 'Fit', value: 'Oversized' }],
        sizes: garmentSizes,
    },
    {
        number: 6,
        title: 'Everyday Cap',
        cat: 'Accessories',
        meta: 'Black',
        price: 350,
        photo: cap,
        alt: 'The black Everyday Cap on a light studio ground',
        note: 'Six-panel cotton twill, adjustable strap.',
        details: [{ label: 'Fabric', value: 'Cotton twill' }, { label: 'Fit', value: 'Adjustable' }],
        sizes: [],
    },
];


const PREVIEW_SAMPLE = false; // preview only: show sample pieces when the shop database is empty

const SHOP = {
    supabaseUrl: 'https://rmxyeavaadtassumvmpt.supabase.co',
    supabaseKey: 'sb_publishable_NdCSgI5SXfsVK-Le_KFtmg_dfj3Lh_c',
    whatsapp: '',
};

const photoByKey: Record<string, string> = {
    'tee-black': teeBlack,
    'tee-white': teeWhite,
    'hoodie-black': hoodieBlack,
    sweatpants: sweatpants,
    'longsleeve-grey': longsleeveGrey,
    cap: cap,
};

const governorates = [
    'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية', 'الغربية', 'المنوفية',
    'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء',
    'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر',
    'الوادي الجديد', 'مطروح',
];

type PlacedOrder = { id: string; total: number; payment: string };

const AR_EXTRA: Record<string, string> = {
    'Drop 01 · Delivery across Egypt · Pay on delivery': 'الدروب ٠١ · توصيل لكل مصر · الدفع عند الاستلام',
    'Menu': 'القائمة',
    'Preview sample pieces. The live shop shows only what is added in the admin app, and shows a “no pieces on sale” message when it is empty.': 'قطع تجريبية للمعاينة. المتجر الحقيقي بيعرض بس اللي بتضيفه من تطبيق الأدمن، وبيظهر رسالة «مفيش قطع متاحة» لما يبقى فاضي.',
    'See the lookbook': 'شوف اللوك بوك',
    'The idea': 'الفكرة',
    'Built heavy. Cut wide. Worn everywhere. Six pieces in black, bone and grey, and nothing else.': 'تقيل في الصنعة. واسع في القصّة. بيتلبس في أي مكان. ست قطع أسود وأوف وايت ورمادي، وبس.',
    'About AX WEAR': 'عن AX WEAR',
    'Quick view': 'نظرة سريعة',
    'Campaign': 'الحملة',
    'The campaign': 'الحملة',
    'Heavy by design.': 'تقيل بالتصميم.',
    'The Signature Hoodie. 400 GSM brushed fleece, double-layer hood, a cut that sits wide on the shoulder.': 'Signature Hoodie. فليس مبطّن ٤٠٠ جرام، هود بطبقتين، وقصّة واسعة على الكتف.',
    'Shop the hoodie': 'تسوّق الهودي',
    'Swipe': 'اسحب',
    'Why AX WEAR': 'ليه AX WEAR',
    'Heavyweight': 'قماش تقيل',
    '240 to 400 GSM cotton and fleece': 'قطن وفليس من ٢٤٠ لـ ٤٠٠ جرام',
    'Dropped shoulder, wide cut': 'كتف واقع وقصّة واسعة',
    'Egypt-wide delivery': 'توصيل لكل مصر',
    'Cash on delivery, confirmed by the team': 'الدفع عند الاستلام، والفريق بيأكد الطلب',
    '14-day exchange': 'استبدال خلال ١٤ يوم',
    'Unworn, tags on': 'من غير استخدام والتاج موجود',
    'Size, care and delivery': 'المقاسات والعناية والتوصيل',
    'Size guide': 'دليل المقاسات',
    'Care': 'العناية',
    'Delivery': 'التوصيل',
    'Returns': 'الاستبدال',
    'How': 'إزاي',
    'Send us your order number and we arrange it.': 'ابعتلنا رقم طلبك وهنرتبها.',
    'Machine wash cold, inside out, with similar dark colours.': 'غسيل غسالة بماية باردة، والقطعة مقلوبة، مع ألوان غامقة زيها.',
    'Do not bleach. Do not use fabric softener on the fleece.': 'من غير كلور. ومن غير ملطّف على الفليس.',
    'Tumble dry low or hang dry. Hang dry keeps the shape longest.': 'نشّاف على حرارة واطية أو نشر. النشر بيحافظ على الشكل أطول.',
    'Iron inside out on low heat. Never iron over prints.': 'كواية مقلوبة على حرارة واطية. ماتكويش على الطباعة.',
    'No pieces are on sale right now. Check back soon.': 'مفيش قطع متاحة دلوقتي. ارجع بعد شوية.',
    'Could not load the pieces. Check your connection and refresh.': 'مش قادر يحمّل القطع. اتأكد من النت وحدّث الصفحة.',
    'Loading…': 'بيحمّل…',
    'Checkout': 'إتمام الطلب',
    'Complete order': 'إتمام الطلب',
    'Full name': 'الاسم بالكامل',
    'Mobile number': 'رقم الموبايل',
    'Governorate': 'المحافظة',
    'Choose': 'اختار',
    'Address': 'العنوان',
    'Street, building, floor, landmark': 'الشارع، العمارة، الدور، علامة مميزة',
    'Notes (optional)': 'ملاحظات (اختياري)',
    'You pay the courier when the order arrives.': 'بتدفع للمندوب لما الطلب يوصلك.',
    'Vodafone Cash': 'فودافون كاش',
    'Transfer the total to the number shown, then place the order. We confirm with you.': 'حوّل الإجمالي على الرقم الظاهر وبعدها أكد الطلب. بنأكد معاك.',
    'Opens once the shop wallet number is added.': 'هيتفتح أول ما رقم محفظة المتجر يتضاف.',
    'Visa / Mastercard': 'فيزا / ماستركارد',
    'Pay by card on the secure checkout page.': 'الدفع بالكارت على صفحة دفع آمنة.',
    'Opens after the payment account is approved.': 'هيتفتح بعد ما حساب الدفع يتوافق عليه.',
    'Send': 'حوّل',
    'to': 'على',
    'Transfer number or reference (optional)': 'رقم التحويل أو المرجع (اختياري)',
    'Sending…': 'بيتبعت…',
    'Place the order': 'أكد الطلب',
    'We call or message you on the number above to confirm delivery.': 'بنكلمك أو نبعتلك على الرقم اللي فوق لتأكيد التوصيل.',
    'Order received': 'الطلب وصلنا',
    'Your order is saved. We will call you to confirm it before it ships.': 'الأوردر اتسجل. هنكلمك نأكده قبل الشحن.',
    'Your details are used only to deliver this order.': 'بياناتك بتتستخدم بس لتوصيل الأوردر ده.',
    'Pay cash on delivery. We confirm every order by phone.': 'الدفع عند الاستلام. بنأكد كل أوردر بالتليفون.',
    'Model photos are stand-ins. Price, size and delivery fee are confirmed with your order.': 'صور الموديلز مؤقتة. السعر والمقاس ومصاريف الشحن بتتأكد معاك مع الأوردر.',
    'AX WEAR · Egypt': 'AX WEAR · مصر',
    'Transfer': 'حوّل',
    'and send us the reference with your order number.': 'وابعتلنا رقم العملية مع رقم الطلب.',
    'Order did not go through. Check your connection and try again.': 'الطلب مبعتش. اتأكد من النت وجرب تاني.',
    'Pay now, delivery after': 'تدفع دلوقتي، والتوصيل بعدين',
    'Order and pay on delivery': 'اطلب وادفع عند الاستلام',
    'InstaPay': 'إنستاباي',
    'Keep the transfer screenshot. We ask for it when we confirm your order.': 'احتفظ بصورة التحويل. بنطلبها منك وقت تأكيد الأوردر.',
    'Cash on delivery or Vodafone Cash. The order is saved and the team confirms with you.': 'الدفع عند الاستلام أو فودافون كاش. الطلب بيتسجل والفريق بيأكده معاك.',
    'Your details are used only to deliver this order and confirm it with you.': 'بياناتك بتستخدم بس لتوصيل الطلب وتأكيده معاك.',
    'Your order is saved. We call or message you on the number you gave to confirm delivery.': 'طلبك اتسجل. بنكلمك أو بنبعتلك على الرقم اللي كتبته لتأكيد التوصيل.',
    'Tap a piece, pick a size and add it to your bag. Payment is cash on delivery. Prices and photos are still drafts.': 'اضغط على القطعة، اختار المقاس وضيفها للشنطة. الدفع عند الاستلام. الأسعار والصور لسه مسودة.',
    'Draft details': 'تفاصيل مسودة',
    'The model photos are AI stand-ins, and prices, sizes, measurements and terms are drafts. Orders placed here are real: they are saved and the team confirms them with you.': 'صور الموديلز مؤقتة بالذكاء الاصطناعي، والأسعار والمقاسات والشروط مسودة. الأوردرات هنا حقيقية: بتتسجل والفريق بيأكدها معاك.',
    'Site built 28 Nov 2026. Cash on delivery. Orders are saved and confirmed by the team.': 'اتبنى الموقع ٢٨ نوفمبر ٢٠٢٦. الدفع عند الاستلام. الأوردرات بتتسجل والفريق بيأكدها.',
    'Payment is cash on delivery. We confirm the order with you before it ships.': 'الدفع عند الاستلام. بنأكد الأوردر معاك قبل الشحن.',
    'Cash on delivery. You pay the courier when the order arrives. Card payment is not available yet.': 'الدفع عند الاستلام. بتدفع للمندوب لما الطلب يوصلك. الدفع بالكارت لسه مش متاح.',
    'Site built 28 Nov 2026. Preview build: checkout is a demo and orders are not sent.': 'اتبنى الموقع ٢٨ نوفمبر ٢٠٢٦. نسخة معاينة: إتمام الطلب تجريبي والطلبات مش بتتبعت.',
};

const AR: Record<string, string> = {"Complete the look": "كمّل الإطلالة", "Continue shopping": "كمّل تسوّق", "Remove": "شيل", "Back to top": "لفوق", "Shop": "تسوّق", "Lookbook": "لوك بوك", "About": "عن البراند", "Size and delivery": "المقاسات والتوصيل", "FAQ": "أسئلة", "Contact": "تواصل", "Winter ’27 · First drop": "شتاء ٢٧ · الدروب الأول", "Premium Egyptian streetwear. Heavyweight essentials, cut clean, made to outlast the season.": "ستريت وير مصري فاخر. قطع أساسية تقيلة، قصّة نضيفة، مصنوعة تعيش أكتر من الموسم.", "Shop the drop": "تسوّق الدروب", "Six pieces. Black, bone and grey. Nothing else.": "ست قطع. أسود وأوف وايت ورمادي. وبس.", "The drop": "الدروب", "Six pieces": "ست قطع", "Winter ’27": "شتاء ٢٧", "The house": "عن البيت", "Questions": "أسئلة شائعة", "Tap a piece, pick a size and add it to your bag. Checkout in this preview is a demo: no order is sent and nothing is charged. Prices and photos are still drafts.": "اضغط على القطعة، اختار المقاس وضيفها للشنطة. إتمام الطلب في المعاينة دي تجريبي: مفيش طلب بيتبعت ولا فلوس بتتخصم. الأسعار والصور لسه مسودة.", "Garment measurements in cm, laid flat and doubled for chest. The cap is one size, adjustable.": "القياسات بالسنتيمتر والقطعة مفرودة، والصدر مضاعف. الكاب مقاس واحد وقابل للضبط.", "Place the order from your bag and the team confirms it with you. The shop WhatsApp number and Instagram will be added here at launch.": "اطلب من الشنطة والفريق بيأكد معاك. رقم واتساب المتجر والإنستجرام هيتضافوا هنا وقت الإطلاق.", "Preview build": "نسخة معاينة", "The model photos are AI stand-ins, and prices, sizes, measurements and terms are drafts. Checkout is a demo: orders placed here are not sent anywhere and no payment is taken.": "صور الموديلز مؤقتة بالذكاء الاصطناعي، والأسعار والمقاسات والشروط مسودة. إتمام الطلب تجريبي: الطلبات هنا مش بتتبعت لأي حد ومفيش دفع بيتم.", "Egyptian · Authentic · Timeless": "مصري · أصيل · خالد", "Site built 27 Nov 2026. Checkout is in demo mode; orders are not sent.": "اتبنى الموقع ٢٧ نوفمبر ٢٠٢٦. إتمام الطلب في وضع تجريبي والطلبات مش بتتبعت.", "Close": "إغلاق", "One size": "مقاس واحد", "Quantity": "الكمية", "Added to bag": "اتضافت للشنطة", "Add to bag": "ضيف للشنطة", "Pick a size first.": "اختار المقاس الأول.", "View bag": "شوف الشنطة", "Size guide": "دليل المقاسات", "Size": "المقاس", "Your bag": "شنطتك", "Nothing in the bag yet. Tap a piece to add it.": "الشنطة فاضية. اضغط على قطعة عشان تضيفها.", "Total": "الإجمالي", "Delivery and payment are arranged with AX WEAR directly. The bag works; sending an order is switched off while the shop details are confirmed.": "التوصيل والدفع بيتم الاتفاق عليهم مع AX WEAR مباشرة. الشنطة شغالة، وإرسال الطلب موقوف لحد ما بيانات المتجر تتأكد.", "Ordering opens soon": "الطلب هيتفتح قريب", "Demo checkout. Nothing is ordered or charged, and no details are collected on this page.": "إتمام طلب تجريبي. مفيش طلب ولا خصم، ومفيش بيانات بتتجمع من الصفحة.", "Drop": "الدروب", "Pieces": "القطع", "Palette": "الألوان", "Cut": "القصّة", "Fabric": "القماش", "Fit": "المقاس والقصّة", "01 — Winter ’27": "٠١ — شتاء ٢٧", "Six": "ست", "Black, off-white, grey": "أسود، أوف وايت، رمادي", "Oversized, dropped shoulder": "أوفر سايز، كتف واقع", "Heavyweight cotton and fleece": "قطن وفليس تقيل", "AX WEAR is an Egyptian streetwear house built on three words: Egyptian, authentic, timeless. Heavyweight fabrics, clean cuts, no noise.": "AX WEAR بيت ستريت وير مصري مبني على ٣ كلمات: مصري، أصيل، خالد. أقمشة تقيلة وقصّات نضيفة من غير دوشة.", "Where": "التوصيل لـ", "All governorates in Egypt": "كل محافظات مصر", "Payment": "الدفع", "Cash on delivery": "الدفع عند الاستلام", "Order": "الطلب", "Placed on the site, confirmed by the team": "بيتسجل على الموقع والفريق بيأكده", "Delivery fee and time": "مصاريف ومدة التوصيل", "Confirmed by the team with your order": "بتتأكد مع الطلب من الفريق", "Exchange": "الاستبدال", "Within 14 days, unworn, tags on": "خلال ١٤ يوم، من غير استخدام والتاج موجود", "Oversized cut. Take your usual size for the intended look, one size down for a closer fit.": "قصّة أوفر سايز. خد مقاسك المعتاد للشكل الواسع، أو مقاس أصغر لو عايزه أقرب للجسم.", "How do I order?": "أطلب إزاي؟", "Pick a piece, choose a size, add it to your bag and place the order. The team confirms it and arranges delivery.": "اختار القطعة والمقاس وضيفها للشنطة وأكد الطلب. الفريق بيأكده وبيرتب التوصيل.", "How do I pay?": "أدفع إزاي؟", "Cash on delivery, or Vodafone Cash. Card payment opens once the payment account is approved.": "الدفع عند الاستلام، أو فودافون كاش. الدفع بالكارت هيتفتح بعد ما حساب الدفع يتوافق عليه.", "Which size should I take?": "آخد مقاس كام؟", "Every piece is cut oversized. Your usual size gives the intended loose look. Go one size down for a closer fit. The size guide has the measurements.": "كل القطع أوفر سايز. مقاسك المعتاد بيدّي الشكل الواسع. خد مقاس أصغر لو عايزه أقرب للجسم. القياسات في دليل المقاسات.", "Can I exchange a piece?": "أقدر أستبدل قطعة؟", "Yes, within 14 days if it is unworn and the tags are on. Send us your order number and we arrange it.": "أيوه، خلال ١٤ يوم لو متلبستش والتاج موجود. ابعتلنا رقم طلبك وهنرتبها.", "Where do you deliver?": "بتوصلوا فين؟", "Across Egypt. The delivery fee and time are confirmed with your order.": "في كل مصر. مصاريف ومدة التوصيل بتتأكد مع الطلب.", "Will there be more drops?": "هيبقى فيه دروبات تانية؟", "Drop 01 is the first. Follow the brand for the next one.": "الدروب ٠١ هو الأول. تابع البراند للدروب الجاي.", "Chest": "الصدر", "Length": "الطول", "Sleeve": "الكم", "Heavyweight cotton, boxy cut, dropped shoulders.": "قطن تقيل، قصّة بوكسي، كتف واقع.", "Brushed fleece, double-layer hood, kangaroo pocket.": "فليس مبطّن، هود بطبقتين، جيب كنغر.", "Relaxed straight leg, elastic waist, pairs with the Signature Hoodie.": "رجل واسعة مستقيمة، وسط مطاط، بيلبس مع Signature Hoodie.", "Soft marl knit, ribbed cuffs, everyday layer.": "تريكو مارل ناعم، أساور ريب، قطعة للاستخدام اليومي.", "Six-panel cotton twill, adjustable strap.": "كاب ٦ قطع قطن تويل، استرابّ قابل للضبط.", "240 GSM cotton": "قطن ٢٤٠ جرام", "400 GSM fleece": "فليس ٤٠٠ جرام", "220 GSM marl knit": "تريكو مارل ٢٢٠ جرام", "Cotton twill": "قطن تويل", "Oversized": "أوفر سايز", "Relaxed": "واسع", "Adjustable": "قابل للضبط", "Black": "أسود", "Off-White": "أوف وايت", "Heather Grey": "رمادي", "All": "الكل", "Tees": "تيشيرتات", "Hoodies": "هوديز", "Bottoms": "بنطلونات", "Accessories": "إكسسوارات"};

const categories = ['All', 'Tees', 'Hoodies', 'Bottoms', 'Accessories'];

const sizeGuide = [
    { size: 'S', chest: '112', length: '68', sleeve: '58' },
    { size: 'M', chest: '116', length: '70', sleeve: '60' },
    { size: 'L', chest: '120', length: '72', sleeve: '62' },
    { size: 'XL', chest: '124', length: '74', sleeve: '64' },
];

const delivery = [
    { label: 'Where', value: 'All governorates in Egypt' },
    { label: 'Payment', value: 'Cash on delivery' },
    { label: 'Order', value: 'Placed on the site, confirmed by the team' },
    { label: 'Delivery fee and time', value: 'Confirmed by the team with your order' },
    { label: 'Exchange', value: 'Within 14 days, unworn, tags on' },
    { label: 'Fit', value: 'Oversized cut. Take your usual size for the intended look, one size down for a closer fit.' },
];

const faqs = [
    { q: 'How do I order?', a: 'Pick a piece, choose a size, add it to your bag and place the order. The team confirms it and arranges delivery.' },
    { q: 'How do I pay?', a: 'Cash on delivery. You pay the courier when the order arrives. Card payment is not available yet.' },
    { q: 'Which size should I take?', a: 'Every piece is cut oversized. Your usual size gives the intended loose look. Go one size down for a closer fit. The size guide has the measurements.' },
    { q: 'Can I exchange a piece?', a: 'Yes, within 14 days if it is unworn and the tags are on. Send us your order number and we arrange it.' },
    { q: 'Where do you deliver?', a: 'Across Egypt. The delivery fee and time are confirmed with your order.' },
    { q: 'Will there be more drops?', a: 'Drop 01 is the first. Follow the brand for the next one.' },
];

const infoTabs = ['Size guide', 'Care', 'Delivery', 'Returns'];

const careLines = [
    'Machine wash cold, inside out, with similar dark colours.',
    'Do not bleach. Do not use fabric softener on the fleece.',
    'Tumble dry low or hang dry. Hang dry keeps the shape longest.',
    'Iron inside out on low heat. Never iron over prints.',
];

const values = [
    { title: 'Heavyweight', text: '240 to 400 GSM cotton and fleece' },
    { title: 'Oversized', text: 'Dropped shoulder, wide cut' },
    { title: 'Egypt-wide delivery', text: 'Cash on delivery, confirmed by the team' },
    { title: '14-day exchange', text: 'Unworn, tags on' },
];

const lookbook = [
    { src: hero, alt: 'Model in a black AX WEAR hoodie in a dark studio', cap: 'Signature Hoodie' },
    { src: teeWhite, alt: 'Model in the off-white tee', cap: 'Essential Tee, Off-White' },
    { src: longsleeveGrey, alt: 'Model in the grey long sleeve', cap: 'Heritage Long Sleeve' },
    { src: sweatpants, alt: 'Model in the black sweatpants', cap: 'Signature Sweatpants' },
];

const houseFacts = [
    { label: 'Drop', value: '01 — Winter ’27' },
    { label: 'Pieces', value: 'Six' },
    { label: 'Palette', value: 'Black, off-white, grey' },
    { label: 'Cut', value: 'Oversized, dropped shoulder' },
    { label: 'Fabric', value: 'Heavyweight cotton and fleece' },
];

type CartLine = { key: string; number: number; title: string; meta: string; price: number; size: string; qty: number };

const egp = (value: number) => `\u2066EGP ${value.toLocaleString('en-US')}\u2069`;

const heroSlides = [
    { src: hero, position: '46% 50%' },
    { src: hoodieBlack, position: upper },
    { src: teeWhite, position: upper },
    { src: longsleeveGrey, position: upper },
    { src: sweatpants, position: '50% 12%' },
];

function AxImg({ className, src, alt, style }: { className?: string; src: string; alt: string; style?: React.CSSProperties }) {
    const [loaded, setLoaded] = useState(false);
    return (
        <img
            className={`${className ?? ''} ax-img${loaded ? ' is-loaded' : ''}`}
            src={src}
            alt={alt}
            style={style}
            onLoad={() => setLoaded(true)}
            ref={(node) => { if (node && node.complete && node.naturalWidth) setLoaded(true); }}
        />
    );
}

function AxDialog({
    open,
    onClose,
    labelledBy,
    closeLabel,
    variant,
    children,
}: {
    open: boolean;
    onClose: () => void;
    labelledBy: string;
    closeLabel: string;
    variant?: 'sheet' | 'drawer' | 'menu' | 'page';
    children: React.ReactNode;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    const timer = useRef<number | undefined>(undefined);
    const animateClose = () => {
        const node = ref.current;
        if (!node || node.classList.contains('ax-leaving')) return;
        node.classList.add('ax-leaving');
        timer.current = window.setTimeout(() => onClose(), 250);
    };
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        if (open && !node.open) {
            window.clearTimeout(timer.current);
            node.classList.remove('ax-leaving');
            node.showModal();
        }
        if (!open && node.open) node.close();
    }, [open]);
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const onCancel = (e: Event) => { e.preventDefault(); animateClose(); };
        const onBackdrop = (e: MouseEvent) => { if (e.target === node) animateClose(); };
        node.addEventListener('cancel', onCancel);
        node.addEventListener('click', onBackdrop);
        return () => {
            node.removeEventListener('cancel', onCancel);
            node.removeEventListener('click', onBackdrop);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => () => window.clearTimeout(timer.current), []);
    return (
        <dialog ref={ref} className={`ax-dialog${variant ? ` ax-dialog--${variant}` : ''}`} aria-labelledby={labelledBy}>
            {variant === 'sheet' ? <span className="ax-sheet-handle" aria-hidden="true" /> : null}
            <button type="button" className="ax-dialog-close" onClick={animateClose}>{closeLabel}</button>
            {children}
        </dialog>
    );
}


Object.assign(AR_EXTRA, {
    'Checkout is a demo in this preview: no order is sent and no payment is taken.': 'الشيك أوت هنا تجريبي: مفيش طلب بيتبعت ومفيش فلوس بتتسحب.',
    'Drop 01 · Winter ’27': 'الدروب ٠١ · شتاء ٢٧',
    'Discover': 'اكتشف',
    'Shop all': 'تسوّق الكل',
    'Egyptian streetwear in heavyweight cotton and fleece, cut oversized. Six pieces in black, bone and grey.': 'ستريت وير مصري من قطن وفليس تقيل، بقصّة أوفر سايز. ست قطع أسود وأوف وايت ورمادي.',
    'Shop by category': 'تسوّق بالقسم',
    'All pieces': 'كل القطع',
    'piece': 'قطعة',
    'pieces': 'قطع',
    'New': 'جديد',
    'The campaign': 'الحملة',
    'Heavy by design.': 'تقيل بالتصميم.',
    'Shop the hoodie': 'تسوّق الهودي',
    'Explore': 'استكشف',
    'The lookbook': 'اللوك بوك',
    'Winter ’27 lookbook': 'لوك بوك شتاء ٢٧',
    'Delivery across Egypt': 'توصيل لكل مصر',
    'Pay on delivery': 'الدفع عند الاستلام',
    '14-day exchange': 'استبدال خلال ١٤ يوم',
    'Help': 'مساعدة',
    'Size and fit': 'المقاس والقصّة',
    'Details': 'التفاصيل',
    'Shipping': 'الشحن',
    'Returns': 'الاستبدال',
    'Care': 'العناية',
    'How do I order?': 'أطلب إزاي؟',
    'Add to bag': 'ضيف للشنطة',
    'Added to bag': 'اتضافت للشنطة',
    'View bag': 'شوف الشنطة',
    'Select a size': 'اختار المقاس',
    'Size guide': 'دليل المقاسات',
    'Order summary': 'ملخص الطلب',
    'Contact': 'تواصل',
    'Delivery': 'التوصيل',
    'Place order': 'أكد الطلب',
    'Subtotal': 'المجموع',
    'Delivery fee': 'مصاريف التوصيل',
    'Confirmed by the team': 'بتتأكد من الفريق',
    'Checkout': 'إتمام الطلب',
    'Secure demo checkout': 'إتمام طلب تجريبي',
    'Close': 'إغلاق',
    'Menu': 'القائمة',
    'Bag': 'الشنطة',
    'Preview sample pieces. The live shop shows only what is added in the admin app, and shows a “no pieces on sale” message when it is empty.': 'قطع تجريبية للمعاينة. المتجر الحقيقي بيعرض بس اللي بتضيفه من تطبيق الأدمن، وبيظهر رسالة «مفيش قطع متاحة» لما يبقى فاضي.',
    'Zoom': 'تكبير',
    'Back to top': 'لفوق',
    'Egyptian · Authentic · Timeless': 'مصري · أصيل · خالد',
    'Drop 01 · Delivery across Egypt · Pay on delivery': 'الدروب ٠١ · توصيل لكل مصر · الدفع عند الاستلام',
    'Heavyweight': 'قماش تقيل',
    'Oversized fit': 'قصّة أوفر سايز',
    'Detail': 'تفصيلة',
    'Built heavy. Cut wide. Worn everywhere.': 'تقيل في الصنعة. واسع في القصّة. بيتلبس في أي مكان.',
});

const heroImg = hero;
const categoryCover: Record<string, string> = { Tees: teeWhite, Hoodies: hoodieBlack, Bottoms: sweatpants, Accessories: cap };
const categoryPos: Record<string, string> = { Tees: upper, Hoodies: upper, Bottoms: '50% 12%', Accessories: '50% 50%' };
const helpItems: { k: string; kind: 'size' | 'care' | 'delivery' | 'returns' | 'faq'; faq?: number }[] = [
    { k: 'Size and fit', kind: 'size' },
    { k: 'Care', kind: 'care' },
    { k: 'Delivery', kind: 'delivery' },
    { k: 'Returns', kind: 'returns' },
    { k: 'How do I order?', kind: 'faq', faq: 0 },
    { k: 'How do I pay?', kind: 'faq', faq: 1 },
];

function SizeTable({ ar, tr }: { ar: boolean; tr: (k: string) => string }) {
    return (
        <div className="ax-table-wrap">
            <table className="ax-table">
                <thead><tr><th>{ar ? 'المقاس' : 'Size'}</th><th>{tr('Chest')}</th><th>{tr('Length')}</th><th>{tr('Sleeve')}</th></tr></thead>
                <tbody>
                    {sizeGuide.map((row) => (<tr key={row.size}><td>{row.size}</td><td>{row.chest}</td><td>{row.length}</td><td>{row.sleeve}</td></tr>))}
                </tbody>
            </table>
            <p className="ax-small">{tr('Garment measurements in cm, laid flat and doubled for chest. The cap is one size, adjustable.')}</p>
            <p className="ax-small">{tr('Oversized cut. Take your usual size for the intended look, one size down for a closer fit.')}</p>
        </div>
    );
}

function HelpBody({ kind, faq, ar, tr }: { kind: string; faq?: number; ar: boolean; tr: (k: string) => string }) {
    if (kind === 'size') return <SizeTable ar={ar} tr={tr} />;
    if (kind === 'care') return <ul className="ax-lines">{careLines.map((l) => <li key={l}>{tr(l)}</li>)}</ul>;
    if (kind === 'delivery') return <ul className="ax-lines">{delivery.filter((f) => f.label !== 'Exchange' && f.label !== 'Fit').map((f) => <li key={f.label}><span>{tr(f.label)}</span><strong>{tr(f.value)}</strong></li>)}</ul>;
    if (kind === 'returns') return <ul className="ax-lines"><li><span>{tr('Exchange')}</span><strong>{tr('Within 14 days, unworn, tags on')}</strong></li><li><span>{tr('How')}</span><strong>{tr('Send us your order number and we arrange it.')}</strong></li></ul>;
    return <p className="ax-p">{tr(faqs[faq ?? 0].a)}</p>;
}

function Accordion({ items }: { items: { k: string; body: React.ReactNode }[] }) {
    const [open, setOpen] = useState(-1);
    return (
        <ul className="ax-acc-list">
            {items.map((it, i) => (
                <li key={it.k} className={open === i ? 'is-open' : ''}>
                    <button type="button" className="ax-acc-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}><span>{it.k}</span><span className="ax-acc-ic" aria-hidden="true" /></button>
                    <div className="ax-acc"><div className="ax-acc-in">{it.body}</div></div>
                </li>
            ))}
        </ul>
    );
}

function CheckoutDialog({
    open, onClose, cart, total, tr, ar, onPlaced, photoFor,
}: {
    open: boolean; onClose: () => void; cart: CartLine[]; total: number; tr: (k: string) => string; ar: boolean; onPlaced: (o: PlacedOrder) => void; photoFor: (n: number) => string | undefined;
}) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [gov, setGov] = useState('');
    const [address, setAddress] = useState('');
    const [notes, setNotes] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const [sumOpen, setSumOpen] = useState(false);

    const phoneOk = /^01[0125][0-9]{8}$/.test(phone.trim());
    const valid = name.trim().length > 1 && phoneOk && !!gov && address.trim().length > 9 && cart.length > 0;

    const submit = async () => {
        if (!valid || sending) return;
        setSending(true);
        setError('');
        const id = 'AX-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2, 5);
        const row = {
            id, name: name.trim(), phone: phone.trim(), governorate: gov, address: address.trim(), notes: notes.trim(),
            items: cart.map((l) => ({ title: l.title, meta: l.meta, size: l.size, qty: l.qty, price: l.price })),
            items_text: cart.map((l) => `${l.title} (${l.meta}${l.size && l.size !== 'One size' ? ' / ' + l.size : ''}) x${l.qty}`).join(' | '),
            total, currency: 'EGP', payment_method: 'cod', transfer_ref: '', status: 'new', lang: ar ? 'ar' : 'en',
        };
        try {
            const res = await fetch(`${SHOP.supabaseUrl}/rest/v1/orders`, {
                method: 'POST',
                headers: { apikey: SHOP.supabaseKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
                body: JSON.stringify(row),
            });
            if (!res.ok) throw new Error(String(res.status));
            onPlaced({ id, total, payment: 'cod' });
        } catch (e) {
            setError(tr('Order did not go through. Check your connection and try again.'));
        } finally {
            setSending(false);
        }
    };

    return (
        <AxDialog open={open} onClose={onClose} labelledBy="ax-checkout-title" closeLabel={tr('Close')} variant="page">
            <div className="ax-co">
                <h2 className="ax-co-title" id="ax-checkout-title">{tr('Checkout')}</h2>
                <p className="ax-small">{tr('Your details are used only to deliver this order.')}</p>
                <button type="button" className="ax-sum-toggle" aria-expanded={sumOpen} onClick={() => setSumOpen(!sumOpen)}>
                    <span>{tr('Order summary')} <i className={sumOpen ? 'is-open' : ''} /></span><strong>{egp(total)}</strong>
                </button>
                {sumOpen ? (
                    <ul className="ax-sum">
                        {cart.map((l) => (
                            <li key={l.key}>
                                <span className="ax-sum-img">{photoFor(l.number) ? <img src={photoFor(l.number)} alt="" /> : null}<b>{l.qty}</b></span>
                                <span className="ax-sum-name"><strong>{l.title}</strong><em>{tr(l.meta)}{l.size && l.size !== 'One size' ? ` · ${l.size}` : ''}</em></span>
                                <span>{egp(l.price * l.qty)}</span>
                            </li>
                        ))}
                    </ul>
                ) : null}
                <h3 className="ax-co-h">{tr('Contact')}</h3>
                <label className="ax-fld"><span>{tr('Full name')}</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                </label>
                <label className="ax-fld"><span>{tr('Mobile number')}</span>
                    <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 11))} inputMode="numeric" placeholder="01xxxxxxxxx" autoComplete="tel" dir="ltr" />
                </label>
                <h3 className="ax-co-h">{tr('Delivery')}</h3>
                <label className="ax-fld"><span>{tr('Governorate')}</span>
                    <select value={gov} onChange={(e) => setGov(e.target.value)}>
                        <option value="">{tr('Choose')}</option>
                        {governorates.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                </label>
                <label className="ax-fld"><span>{tr('Address')}</span>
                    <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder={tr('Street, building, floor, landmark')} />
                </label>
                <label className="ax-fld"><span>{tr('Notes (optional)')}</span>
                    <input value={notes} onChange={(e) => setNotes(e.target.value)} />
                </label>
                <h3 className="ax-co-h">{tr('Payment')}</h3>
                <div className="ax-pay-on"><i /><span><strong>{tr('Cash on delivery')}</strong><em>{tr('You pay the courier when the order arrives.')}</em></span></div>
                <div className="ax-rows">
                    <p><span>{tr('Subtotal')}</span><span>{egp(total)}</span></p>
                    <p><span>{tr('Delivery fee')}</span><span>{tr('Confirmed by the team')}</span></p>
                    <p className="ax-rows-total"><span>{tr('Total')}</span><strong>{egp(total)}</strong></p>
                </div>
                {error ? <p className="ax-err">{error}</p> : null}
                <p className="ax-small">{tr('We call or message you on the number above to confirm delivery.')}</p>
                <div className="ax-bottombar">
                    <button type="button" className={`ax-btn ax-btn--solid${sending ? ' is-sending' : ''}`} onClick={submit} disabled={!valid || sending}>
                        {sending ? tr('Sending…') : `${tr('Place order')} · ${egp(total)}`}
                    </button>
                </div>
            </div>
        </AxDialog>
    );
}

export function App() {
    const root = useRef<HTMLDivElement>(null);
    const [cart, setCart, saved] = useLocalState<CartLine[]>('axwear-bag.v1', []);
    const [lang, setLang, langSaved] = useLocalState<string>('axwear-lang.v1', 'en');
    const ar = lang === 'ar';
    const tr = (k: string) => (ar ? (AR[k] ?? AR_EXTRA[k] ?? k) : k);
    const [cat, setCat] = useState('All');
    const [catalog, setCatalog] = useState<Product[]>([]);
    const [catalogState, setCatalogState] = useState<'loading' | 'ok' | 'error'>('loading');
    const [sampleShown, setSampleShown] = useState(false);
    const [checkoutOpen, setCheckoutOpen] = useState(false);
    const [order, setOrder] = useState<PlacedOrder | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [openItem, setOpenItem] = useState<Product | null>(null);
    const [pickedSize, setPickedSize] = useState('');
    const [added, setAdded] = useState(false);
    const [slide, setSlide] = useState(0);

    useEffect(() => {
        if (!SHOP.supabaseUrl) return;
        let alive = true;
        fetch(`${SHOP.supabaseUrl}/rest/v1/products?select=*&order=sort.asc`, { headers: { apikey: SHOP.supabaseKey }, cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
            .then((rows: any[]) => {
                if (!alive || !Array.isArray(rows)) return;
                setCatalogState('ok');
                if (PREVIEW_SAMPLE && rows.length === 0) { setCatalog(products); setSampleShown(true); return; }
                setCatalog(rows.map((row: any) => ({
                    number: Number(row.number) || 0,
                    title: row.title,
                    meta: row.meta || '',
                    price: Number(row.price) || 0,
                    photo: row.photo_url || photoByKey[row.photo_key] || hero,
                    alt: row.alt || row.title,
                    position: upper,
                    note: row.note || '',
                    details: Array.isArray(row.details) ? row.details : [],
                    sizes: Array.isArray(row.sizes) ? row.sizes : [],
                    cat: row.cat,
                })));
            })
            .catch(() => { if (alive) setCatalogState('error'); });
        return () => { alive = false; };
    }, []);

    const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const shown = catalog.filter((product) => cat === 'All' || product.cat === cat);
    const catsPresent = categories.filter((c) => c !== 'All' && catalog.some((p) => p.cat === c));
    const photoFor = (n: number) => catalog.find((p) => p.number === n)?.photo;

    useEffect(() => {
        const el = root.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;
        const targets = Array.from(el.querySelectorAll<HTMLElement>('.ax-rv'));
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ax-in'); io.unobserve(e.target); } });
        }, { threshold: 0.1 });
        targets.forEach((t) => io.observe(t));
        el.classList.add('ax-anim');
        return () => io.disconnect();
    }, [catalogState, cat]);

    const count = cart.reduce((sum, line) => sum + line.qty, 0);
    const total = cart.reduce((sum, line) => sum + line.qty * line.price, 0);

    const openProduct = (product: Product) => {
        setOpenItem(product);
        setPickedSize(product.sizes.length ? '' : 'One size');
        setAdded(false);
        setSlide(0);
    };

    const addToCart = () => {
        if (!openItem || !saved.ready) return;
        if (openItem.sizes.length && !pickedSize) return;
        const size = pickedSize || 'One size';
        const key = `${openItem.number}-${size}`;
        setCart((lines) => {
            const found = lines.find((line) => line.key === key);
            if (found) return lines.map((line) => (line.key === key ? { ...line, qty: Math.min(9, line.qty + 1) } : line));
            return [...lines, { key, number: openItem.number, title: openItem.title, meta: openItem.meta, price: openItem.price, size, qty: 1 }];
        });
        setAdded(true);
    };

    const changeQty = (key: string, delta: number) => {
        setCart((lines) => lines.flatMap((line) => {
            if (line.key !== key) return [line];
            const qty = line.qty + delta;
            return qty < 1 ? [] : [{ ...line, qty: Math.min(9, qty) }];
        }));
    };

    const onSlide = (e: React.UIEvent<HTMLDivElement>) => {
        const t = e.currentTarget;
        setSlide(Math.min(1, Math.round(Math.abs(t.scrollLeft) / Math.max(1, t.clientWidth))));
    };

    const goCat = (c: string) => { setCat(c); setTimeout(() => go('ax-shop'), 30); };
    const helpAll = helpItems.map((h) => ({ k: tr(h.k), body: <HelpBody kind={h.kind} faq={h.faq} ar={ar} tr={tr} /> }));
    const faqRest = faqs.slice(2).map((f) => ({ k: tr(f.q), body: <p className="ax-p">{tr(f.a)}</p> }));

    return <FileCard>
        <div className={`ax${ar ? ' is-ar' : ''}`} ref={root} dir={ar ? 'rtl' : 'ltr'} lang={ar ? 'ar' : 'en'}>

            <div className="ax-top">{tr('Drop 01 · Delivery across Egypt · Pay on delivery')}</div>
            <div className="ax-bar" id="ax-top">
                <span className="ax-bar-l">
                    <button type="button" className="ax-txt" onClick={() => setMenuOpen(true)}>{tr('Menu')}</button>
                </span>
                <button type="button" className="ax-word" onClick={() => go('ax-top')} aria-label="AX WEAR">AX WEAR</button>
                <span className="ax-bar-r">
                    <button type="button" className="ax-txt" onClick={() => { if (langSaved.ready) setLang(ar ? 'en' : 'ar'); }} aria-label={ar ? 'Switch to English' : 'التبديل للعربية'}>{ar ? 'EN' : 'عربي'}</button>
                    <button type="button" className="ax-txt" onClick={() => setCartOpen(true)}>{tr('Bag')}{count ? <span className="ax-badge" key={count}>{count}</span> : null}</button>
                </span>
            </div>

            <header className="ax-hero">
                <AxImg className="ax-hero-img" src={heroImg} alt="Model in a black AX WEAR hoodie" style={{ objectPosition: '46% 30%' }} />
                <div className="ax-hero-shade" />
                <div className="ax-hero-body">
                    <p className="ax-kicker">{tr('Drop 01 · Winter ’27')}</p>
                    <h1 className="ax-hero-title">{ar ? <>الدروب<br />٠١</> : <>Drop<br />01</>}</h1>
                    <div className="ax-duo">
                        <button type="button" className="ax-btn ax-btn--solid" onClick={() => go('ax-shop')}>{tr('Shop')}</button>
                        <button type="button" className="ax-btn ax-btn--line" onClick={() => go('ax-explore')}>{tr('Discover')}</button>
                    </div>
                </div>
            </header>

            <section className="ax-intro ax-rv">
                <p>{tr('Egyptian streetwear in heavyweight cotton and fleece, cut oversized. Six pieces in black, bone and grey.')}</p>
            </section>

            {catsPresent.length > 1 ? (
                <section className="ax-cats" aria-label={tr('Shop by category')}>
                    <div className="ax-cats-head ax-rv"><h2>{tr('Shop by category')}</h2></div>
                    <div className="ax-cats-row">
                        {catsPresent.map((c) => (
                            <button type="button" className="ax-cat" key={c} onClick={() => goCat(c)}>
                                <span className="ax-cat-img"><AxImg src={categoryCover[c] ?? hero} alt="" style={{ objectPosition: categoryPos[c] }} /></span>
                                <span className="ax-cat-lbl"><span>{tr(c)}</span><span>→</span></span>
                            </button>
                        ))}
                    </div>
                </section>
            ) : null}

            <section className="ax-shop" id="ax-shop">
                <div className="ax-shop-head ax-rv">
                    <h2>{tr('All pieces')}</h2>
                    <span>{catalogState === 'ok' ? (ar ? `${shown.length} قطع` : `${shown.length} ${shown.length === 1 ? 'piece' : 'pieces'}`) : ''}</span>
                </div>
                <div className="ax-filters" role="group" aria-label="Filter by category">
                    {categories.map((name) => (
                        <button type="button" key={name} className={cat === name ? 'is-on' : ''} aria-pressed={cat === name} onClick={() => setCat(name)}>{tr(name)}</button>
                    ))}
                </div>
                <div className="ax-grid" key={cat}>
                    {shown.map((product, index) => (
                        <button type="button" className="ax-card" key={`${product.number}-${index}`} style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }} onClick={() => openProduct(product)}>
                            <span className="ax-card-img">
                                <AxImg src={product.photo} alt={product.alt} style={product.position ? { objectPosition: product.position } : undefined} />
                                {index < 2 && cat === 'All' ? <span className="ax-tag">{tr('New')}</span> : null}
                            </span>
                            <span className="ax-card-name">{product.title}</span>
                            <span className="ax-card-sub"><span>{tr(product.meta)}</span><span>{egp(product.price)}</span></span>
                        </button>
                    ))}
                </div>
                {sampleShown ? <p className="ax-sample">{tr('Preview sample pieces. The live shop shows only what is added in the admin app, and shows a “no pieces on sale” message when it is empty.')}</p> : null}
                {catalogState === 'ok' && catalog.length === 0 ? <p className="ax-empty">{tr('No pieces are on sale right now. Check back soon.')}</p> : null}
                {catalogState === 'error' ? <p className="ax-empty">{tr('Could not load the pieces. Check your connection and refresh.')}</p> : null}
                {catalogState === 'loading' ? <p className="ax-empty ax-empty--s">{tr('Loading…')}</p> : null}
            </section>

            <section className="ax-story">
                <AxImg src={hero} alt="Model in a black AX WEAR hoodie in a dark studio" style={{ objectPosition: '46% 36%' }} />
                <div className="ax-story-shade" />
                <div className="ax-story-body ax-rv">
                    <p className="ax-kicker">{tr('The campaign')}</p>
                    <h2>{tr('Heavy by design.')}</h2>
                    <p className="ax-story-p">{tr('The Signature Hoodie. 400 GSM brushed fleece, double-layer hood, a cut that sits wide on the shoulder.')}</p>
                    <button type="button" className="ax-btn ax-btn--solid" onClick={() => go('ax-shop')}>{tr('Shop the hoodie')}</button>
                </div>
            </section>

            <section className="ax-explore" id="ax-explore">
                <div className="ax-shop-head ax-rv"><h2>{tr('Explore')}</h2><span>{tr('Winter ’27 lookbook')}</span></div>
                <figure className="ax-ex-big ax-rv"><AxImg src={lookbook[1].src} alt={lookbook[1].alt} style={{ objectPosition: '50% 20%' }} /><figcaption>{lookbook[1].cap}</figcaption></figure>
                <div className="ax-ex-pair">
                    <figure className="ax-rv"><AxImg src={lookbook[2].src} alt={lookbook[2].alt} /><figcaption>{lookbook[2].cap}</figcaption></figure>
                    <figure className="ax-rv"><AxImg src={lookbook[3].src} alt={lookbook[3].alt} /><figcaption>{lookbook[3].cap}</figcaption></figure>
                </div>
                <p className="ax-manifesto ax-rv">{tr('Built heavy. Cut wide. Worn everywhere.')}</p>
                <ul className="ax-service ax-rv">
                    <li><strong>{tr('Heavyweight')}</strong><span>{tr('240 to 400 GSM cotton and fleece')}</span></li>
                    <li><strong>{tr('Oversized fit')}</strong><span>{tr('Dropped shoulder, wide cut')}</span></li>
                    <li><strong>{tr('Delivery across Egypt')}</strong><span>{tr('Cash on delivery, confirmed by the team')}</span></li>
                    <li><strong>{tr('14-day exchange')}</strong><span>{tr('Unworn, tags on')}</span></li>
                </ul>
            </section>

            <section className="ax-help" id="ax-help">
                <div className="ax-shop-head ax-rv"><h2>{tr('Help')}</h2></div>
                <Accordion items={[...helpAll, ...faqRest]} />
                <p className="ax-small ax-rv">{tr('Model photos are stand-ins. Price, size and delivery fee are confirmed with your order.')}</p>
            </section>

            <footer className="ax-foot">
                <p className="ax-foot-word">AX WEAR</p>
                <p className="ax-foot-tag">{tr('Egyptian · Authentic · Timeless')}</p>
                <nav className="ax-foot-links">
                    <button type="button" onClick={() => go('ax-shop')}>{tr('Shop')}</button>
                    <button type="button" onClick={() => go('ax-explore')}>{tr('Explore')}</button>
                    <button type="button" onClick={() => go('ax-help')}>{tr('Help')}</button>
                    <button type="button" onClick={() => go('ax-top')}>{tr('Back to top')}</button>
                </nav>
                <p className="ax-foot-small">{tr('AX WEAR · Egypt')}</p>
            </footer>

            <AxDialog open={menuOpen} onClose={() => setMenuOpen(false)} labelledBy="ax-menu-title" closeLabel={tr('Close')} variant="menu">
                <nav className="ax-menu" aria-labelledby="ax-menu-title">
                    <h2 id="ax-menu-title" className="ax-menu-t">AX WEAR</h2>
                    {([['ax-shop', 'Shop all'], ['ax-explore', 'Explore'], ['ax-help', 'Help']] as const).map(([id, label]) => (
                        <button type="button" key={id} onClick={() => { setMenuOpen(false); setTimeout(() => go(id), 80); }}>{tr(label)}</button>
                    ))}
                    {catsPresent.length > 1 ? catsPresent.map((c) => (
                        <button type="button" className="ax-menu-sub" key={c} onClick={() => { setMenuOpen(false); setTimeout(() => goCat(c), 80); }}>{tr(c)}</button>
                    )) : null}
                </nav>
            </AxDialog>

            <AxDialog open={!!openItem} onClose={() => setOpenItem(null)} labelledBy="ax-item-title" closeLabel={tr('Close')} variant="page">
                {openItem ? (
                    <div className="ax-pdp" key={openItem.number}>
                        <div className="ax-gal" onScroll={onSlide}>
                            <div className="ax-gal-s"><AxImg src={openItem.photo} alt={openItem.alt} style={openItem.position ? { objectPosition: openItem.position } : undefined} /></div>
                            {openItem.cat !== 'Accessories' ? <div className="ax-gal-s ax-gal-zoom"><AxImg src={openItem.photo} alt={tr('Detail')} /></div> : null}
                        </div>
                        {openItem.cat !== 'Accessories' ? <p className="ax-gal-n">{slide + 1} / 2</p> : null}
                        <div className="ax-pdp-body">
                            <h2 className="ax-pdp-name" id="ax-item-title">{openItem.title}</h2>
                            <p className="ax-pdp-price">{egp(openItem.price)}</p>
                            <p className="ax-pdp-meta">{tr(openItem.meta)}{openItem.details[0] ? ` · ${tr(openItem.details[0].value)}` : ''}{openItem.details[1] ? ` · ${tr(openItem.details[1].value)}` : ''}</p>
                            {openItem.sizes.length ? (
                                <div className="ax-sizes">
                                    <p className="ax-sizes-h"><span>{tr('Select a size')}</span><button type="button" onClick={() => { const el = document.getElementById('ax-pdp-size'); el?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>{tr('Size guide')}</button></p>
                                    <div className="ax-sizes-row">
                                        {openItem.sizes.map((size) => (
                                            <button type="button" key={size} className={pickedSize === size ? 'is-on' : ''} aria-pressed={pickedSize === size} onClick={() => { setPickedSize(size); setAdded(false); }}>{size}</button>
                                        ))}
                                    </div>
                                </div>
                            ) : <p className="ax-pdp-meta">{tr('One size')}</p>}
                            <p className="ax-p">{tr(openItem.note)}</p>
                            <Accordion items={[
                                { k: tr('Details'), body: <ul className="ax-lines">{openItem.details.map((d) => <li key={d.label}><span>{tr(d.label)}</span><strong>{tr(d.value)}</strong></li>)}</ul> },
                                { k: tr('Size and fit'), body: <div id="ax-pdp-size"><SizeTable ar={ar} tr={tr} /></div> },
                                { k: tr('Shipping'), body: <HelpBody kind="delivery" ar={ar} tr={tr} /> },
                                { k: tr('Returns'), body: <HelpBody kind="returns" ar={ar} tr={tr} /> },
                            ]} />
                            <div className="ax-also">
                                <h3>{tr('Complete the look')}</h3>
                                <div className="ax-also-row">
                                    {catalog.filter((p) => p.number !== openItem.number && p.cat !== openItem.cat).slice(0, 4).map((p) => (
                                        <button type="button" key={p.number} onClick={() => { openProduct(p); document.querySelector('.ax-dialog[open]')?.scrollTo(0, 0); }}>
                                            <span className="ax-also-img"><AxImg src={p.photo} alt={p.alt} style={p.position ? { objectPosition: p.position } : undefined} /></span>
                                            <span>{p.title}</span><span>{egp(p.price)}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="ax-bottombar">
                            {added ? (
                                <button type="button" className="ax-btn ax-btn--solid" onClick={() => { setOpenItem(null); setCartOpen(true); }}>✓ {tr('Added to bag')} · {tr('View bag')}</button>
                            ) : (
                                <button type="button" className="ax-btn ax-btn--solid" onClick={addToCart} disabled={openItem.sizes.length > 0 && !pickedSize}>
                                    {openItem.sizes.length && !pickedSize ? tr('Select a size') : `${tr('Add to bag')} · ${egp(openItem.price)}`}
                                </button>
                            )}
                        </div>
                    </div>
                ) : null}
            </AxDialog>

            <AxDialog open={cartOpen} onClose={() => setCartOpen(false)} labelledBy="ax-bag-title" closeLabel={tr('Close')} variant="drawer">
                <div className="ax-bagwrap">
                    <h2 className="ax-co-title" id="ax-bag-title">{tr('Your bag')}{count ? ` (${count})` : ''}</h2>
                    {cart.length === 0 ? (
                        <p className="ax-p">{tr('Nothing in the bag yet. Tap a piece to add it.')}</p>
                    ) : (
                        <>
                            <ul className="ax-bag">
                                {cart.map((line) => (
                                    <li key={line.key}>
                                        <span className="ax-bag-img">{photoFor(line.number) ? <img src={photoFor(line.number)} alt="" /> : null}</span>
                                        <span className="ax-bag-info">
                                            <strong>{line.title}</strong>
                                            <em>{tr(line.meta)}{line.size && line.size !== 'One size' ? ` · ${line.size}` : ''}</em>
                                            <span className="ax-qty">
                                                <button type="button" onClick={() => changeQty(line.key, -1)} aria-label={`Fewer ${line.title}`}>−</button>
                                                <span>{line.qty}</span>
                                                <button type="button" onClick={() => changeQty(line.key, 1)} aria-label={`More ${line.title}`}>+</button>
                                            </span>
                                        </span>
                                        <span className="ax-bag-price">{egp(line.price * line.qty)}<button type="button" onClick={() => setCart((lines) => lines.filter((l) => l.key !== line.key))}>{tr('Remove')}</button></span>
                                    </li>
                                ))}
                            </ul>
                            <div className="ax-rows">
                                <p><span>{tr('Subtotal')}</span><span>{egp(total)}</span></p>
                                <p><span>{tr('Delivery fee')}</span><span>{tr('Confirmed by the team')}</span></p>
                            </div>
                            <p className="ax-small">{tr('Pay cash on delivery. We confirm every order by phone.')}</p>
                            <div className="ax-bottombar">
                                <button type="button" className="ax-btn ax-btn--solid" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>{tr('Checkout')} · {egp(total)}</button>
                            </div>
                        </>
                    )}
                </div>
            </AxDialog>

            <CheckoutDialog
                open={checkoutOpen}
                onClose={() => setCheckoutOpen(false)}
                cart={cart}
                total={total}
                tr={tr}
                ar={ar}
                photoFor={photoFor}
                onPlaced={(placed) => { setOrder(placed); setCart([]); setCheckoutOpen(false); setCartOpen(false); }}
            />

            <AxDialog open={!!order} onClose={() => setOrder(null)} labelledBy="ax-done-title" closeLabel={tr('Close')} variant="page">
                <div className="ax-done">
                    <svg className="ax-check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" /><path d="M15 27l8 8 15-16" /></svg>
                    <h2 className="ax-co-title" id="ax-done-title">{tr('Order received')}</h2>
                    <p className="ax-order-id">{order?.id}</p>
                    <p className="ax-p">{tr('Your order is saved. We will call you to confirm it before it ships.')}</p>
                    <p className="ax-rows-total ax-done-total"><span>{tr('Total')}</span><strong>{egp(order?.total || 0)}</strong></p>
                    <div className="ax-bottombar"><button type="button" className="ax-btn ax-btn--solid" onClick={() => setOrder(null)}>{tr('Continue shopping')}</button></div>
                </div>
            </AxDialog>
        </div>
    </FileCard>;
}
