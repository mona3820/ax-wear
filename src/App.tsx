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


const SHOP = {
    supabaseUrl: 'https://rmxyeavaadtassumvmpt.supabase.co',
    supabaseKey: 'sb_publishable_NdCSgI5SXfsVK-Le_KFtmg_dfj3Lh_c',
    whatsapp: '',
    vodafoneCash: '01147566897',
    instapay: '',
    cardEnabled: false,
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
    'Keep this number. We will contact you to confirm delivery.': 'احتفظ بالرقم ده. هنتواصل معاك لتأكيد التوصيل.',
    'Transfer': 'حوّل',
    'and send us the reference with your order number.': 'وابعتلنا رقم العملية مع رقم الطلب.',
    'Order did not go through. Check your connection and try again.': 'الطلب مبعتش. اتأكد من النت وجرب تاني.',
    'Pay now, delivery after': 'تدفع دلوقتي، والتوصيل بعدين',
    'Order and pay on delivery': 'اطلب وادفع عند الاستلام',
    'InstaPay': 'إنستاباي',
    'Keep the transfer screenshot. We ask for it when we confirm your order.': 'احتفظ بصورة التحويل. بنطلبها منك وقت تأكيد الأوردر.',
    'Cash on delivery or Vodafone Cash. The order is saved and the team confirms with you.': 'الدفع عند الاستلام أو فودافون كاش. الطلب بيتسجل والفريق بيأكده معاك.',
};

const AR: Record<string, string> = {"Complete the look": "كمّل الإطلالة", "Continue shopping": "كمّل تسوّق", "Remove": "شيل", "Back to top": "لفوق", "Shop": "تسوّق", "Lookbook": "لوك بوك", "About": "عن البراند", "Size and delivery": "المقاسات والتوصيل", "FAQ": "أسئلة", "Contact": "تواصل", "Winter ’27 · First drop": "شتاء ٢٧ · الدروب الأول", "Premium Egyptian streetwear. Heavyweight essentials, cut clean, made to outlast the season.": "ستريت وير مصري فاخر. قطع أساسية تقيلة، قصّة نضيفة، مصنوعة تعيش أكتر من الموسم.", "Shop the drop": "تسوّق الدروب", "Six pieces. Black, bone and grey. Nothing else.": "ست قطع. أسود وأوف وايت ورمادي. وبس.", "The drop": "الدروب", "Six pieces": "ست قطع", "Winter ’27": "شتاء ٢٧", "The house": "عن البيت", "Questions": "أسئلة شائعة", "Tap a piece, pick a size and add it to your bag. Orders placed here are saved and the team confirms them with you. Prices and photos are still drafts.": "اضغط على القطعة، اختار المقاس وضيفها للشنطة. الطلبات بتتسجل فعلا والفريق بيأكدها معاك. الأسعار والصور لسه مسودة.", "Garment measurements in cm, laid flat and doubled for chest. The cap is one size, adjustable.": "القياسات بالسنتيمتر والقطعة مفرودة، والصدر مضاعف. الكاب مقاس واحد وقابل للضبط.", "Place the order from your bag and the team confirms it with you. The shop WhatsApp number and Instagram will be added here at launch.": "اطلب من الشنطة والفريق بيأكد معاك. رقم واتساب المتجر والإنستجرام هيتضافوا هنا وقت الإطلاق.", "Preview build": "نسخة معاينة", "The model photos are AI stand-ins, and prices, sizes, measurements and terms are drafts. Orders placed here are real: they are saved and the team follows up with you.": "صور الموديلز مؤقتة بالذكاء الاصطناعي، والأسعار والمقاسات والشروط مسودة. لكن الطلبات حقيقية: بتتسجل والفريق بيتابع معاك.", "Egyptian · Authentic · Timeless": "مصري · أصيل · خالد", "Site built 27 Nov 2026. Orders placed here are saved and confirmed by the team.": "اتبنى الموقع ٢٧ نوفمبر ٢٠٢٦. الطلبات بتتسجل والفريق بيأكدها معاك.", "Close": "إغلاق", "One size": "مقاس واحد", "Quantity": "الكمية", "Added to bag": "اتضافت للشنطة", "Add to bag": "ضيف للشنطة", "Pick a size first.": "اختار المقاس الأول.", "View bag": "شوف الشنطة", "Size guide": "دليل المقاسات", "Size": "المقاس", "Your bag": "شنطتك", "Nothing in the bag yet. Tap a piece to add it.": "الشنطة فاضية. اضغط على قطعة عشان تضيفها.", "Total": "الإجمالي", "Delivery and payment are arranged with AX WEAR directly. The bag works; sending an order is switched off while the shop details are confirmed.": "التوصيل والدفع بيتم الاتفاق عليهم مع AX WEAR مباشرة. الشنطة شغالة، وإرسال الطلب موقوف لحد ما بيانات المتجر تتأكد.", "Ordering opens soon": "الطلب هيتفتح قريب", "Demo checkout. Nothing is ordered or charged, and no details are collected on this page.": "إتمام طلب تجريبي. مفيش طلب ولا خصم، ومفيش بيانات بتتجمع من الصفحة.", "Drop": "الدروب", "Pieces": "القطع", "Palette": "الألوان", "Cut": "القصّة", "Fabric": "القماش", "Fit": "المقاس والقصّة", "01 — Winter ’27": "٠١ — شتاء ٢٧", "Six": "ست", "Black, off-white, grey": "أسود، أوف وايت، رمادي", "Oversized, dropped shoulder": "أوفر سايز، كتف واقع", "Heavyweight cotton and fleece": "قطن وفليس تقيل", "AX WEAR is an Egyptian streetwear house built on three words: Egyptian, authentic, timeless. Heavyweight fabrics, clean cuts, no noise.": "AX WEAR بيت ستريت وير مصري مبني على ٣ كلمات: مصري، أصيل، خالد. أقمشة تقيلة وقصّات نضيفة من غير دوشة.", "Where": "التوصيل لـ", "All governorates in Egypt": "كل محافظات مصر", "Payment": "الدفع", "Cash on delivery": "الدفع عند الاستلام", "Order": "الطلب", "Placed on the site, confirmed by the team": "بيتسجل على الموقع والفريق بيأكده", "Delivery fee and time": "مصاريف ومدة التوصيل", "Confirmed by the team with your order": "بتتأكد مع الطلب من الفريق", "Exchange": "الاستبدال", "Within 14 days, unworn, tags on": "خلال ١٤ يوم، من غير استخدام والتاج موجود", "Oversized cut. Take your usual size for the intended look, one size down for a closer fit.": "قصّة أوفر سايز. خد مقاسك المعتاد للشكل الواسع، أو مقاس أصغر لو عايزه أقرب للجسم.", "How do I order?": "أطلب إزاي؟", "Pick a piece, choose a size, add it to your bag and place the order. The team confirms it and arranges delivery.": "اختار القطعة والمقاس وضيفها للشنطة وأكد الطلب. الفريق بيأكده وبيرتب التوصيل.", "How do I pay?": "أدفع إزاي؟", "Cash on delivery, or Vodafone Cash. Card payment opens once the payment account is approved.": "الدفع عند الاستلام، أو فودافون كاش. الدفع بالكارت هيتفتح بعد ما حساب الدفع يتوافق عليه.", "Which size should I take?": "آخد مقاس كام؟", "Every piece is cut oversized. Your usual size gives the intended loose look. Go one size down for a closer fit. The size guide has the measurements.": "كل القطع أوفر سايز. مقاسك المعتاد بيدّي الشكل الواسع. خد مقاس أصغر لو عايزه أقرب للجسم. القياسات في دليل المقاسات.", "Can I exchange a piece?": "أقدر أستبدل قطعة؟", "Yes, within 14 days if it is unworn and the tags are on. Send us your order number and we arrange it.": "أيوه، خلال ١٤ يوم لو متلبستش والتاج موجود. ابعتلنا رقم طلبك وهنرتبها.", "Where do you deliver?": "بتوصلوا فين؟", "Across Egypt. The delivery fee and time are confirmed with your order.": "في كل مصر. مصاريف ومدة التوصيل بتتأكد مع الطلب.", "Will there be more drops?": "هيبقى فيه دروبات تانية؟", "Drop 01 is the first. Follow the brand for the next one.": "الدروب ٠١ هو الأول. تابع البراند للدروب الجاي.", "Chest": "الصدر", "Length": "الطول", "Sleeve": "الكم", "Heavyweight cotton, boxy cut, dropped shoulders.": "قطن تقيل، قصّة بوكسي، كتف واقع.", "Brushed fleece, double-layer hood, kangaroo pocket.": "فليس مبطّن، هود بطبقتين، جيب كنغر.", "Relaxed straight leg, elastic waist, pairs with the Signature Hoodie.": "رجل واسعة مستقيمة، وسط مطاط، بيلبس مع Signature Hoodie.", "Soft marl knit, ribbed cuffs, everyday layer.": "تريكو مارل ناعم، أساور ريب، قطعة للاستخدام اليومي.", "Six-panel cotton twill, adjustable strap.": "كاب ٦ قطع قطن تويل، استرابّ قابل للضبط.", "240 GSM cotton": "قطن ٢٤٠ جرام", "400 GSM fleece": "فليس ٤٠٠ جرام", "220 GSM marl knit": "تريكو مارل ٢٢٠ جرام", "Cotton twill": "قطن تويل", "Oversized": "أوفر سايز", "Relaxed": "واسع", "Adjustable": "قابل للضبط", "Black": "أسود", "Off-White": "أوف وايت", "Heather Grey": "رمادي", "All": "الكل", "Tees": "تيشيرتات", "Hoodies": "هوديز", "Bottoms": "بنطلونات", "Accessories": "إكسسوارات"};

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
    { q: 'How do I pay?', a: 'Cash on delivery, or Vodafone Cash. Card payment opens once the payment account is approved.' },
    { q: 'Which size should I take?', a: 'Every piece is cut oversized. Your usual size gives the intended loose look. Go one size down for a closer fit. The size guide has the measurements.' },
    { q: 'Can I exchange a piece?', a: 'Yes, within 14 days if it is unworn and the tags are on. Send us your order number and we arrange it.' },
    { q: 'Where do you deliver?', a: 'Across Egypt. The delivery fee and time are confirmed with your order.' },
    { q: 'Will there be more drops?', a: 'Drop 01 is the first. Follow the brand for the next one.' },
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

const egp = (value: number) => `EGP ${value.toLocaleString('en-US')}`;

function AxDialog({
    open,
    onClose,
    labelledBy,
    children,
}: {
    open: boolean;
    onClose: () => void;
    labelledBy: string;
    children: React.ReactNode;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        if (open && !node.open) node.showModal();
        if (!open && node.open) node.close();
    }, [open]);
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const handle = () => onClose();
        node.addEventListener('close', handle);
        return () => node.removeEventListener('close', handle);
    }, [onClose]);
    return (
        <dialog ref={ref} className="ax-dialog" aria-labelledby={labelledBy}>
            {children}
        </dialog>
    );
}


function CheckoutDialog({
    open,
    onClose,
    cart,
    total,
    tr,
    ar,
    onPlaced,
}: {
    open: boolean;
    onClose: () => void;
    cart: CartLine[];
    total: number;
    tr: (k: string) => string;
    ar: boolean;
    onPlaced: (o: PlacedOrder) => void;
}) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [gov, setGov] = useState('');
    const [address, setAddress] = useState('');
    const [notes, setNotes] = useState('');
    const [pay, setPay] = useState('cod');
    const [ref, setRef] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');

    const walletReady = !!(SHOP.vodafoneCash || SHOP.instapay);
    const phoneOk = /^01[0125][0-9]{8}$/.test(phone.trim());
    const valid = name.trim().length > 1 && phoneOk && !!gov && address.trim().length > 9 && cart.length > 0 && (pay !== 'wallet' || walletReady) && (pay !== 'card' || SHOP.cardEnabled);

    const submit = async () => {
        if (!valid || sending) return;
        setSending(true);
        setError('');
        const id = 'AX-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2, 5);
        const row = {
            id,
            name: name.trim(),
            phone: phone.trim(),
            governorate: gov,
            address: address.trim(),
            notes: notes.trim(),
            items: cart.map((l) => ({ title: l.title, meta: l.meta, size: l.size, qty: l.qty, price: l.price })),
            items_text: cart.map((l) => `${l.title} (${l.meta}${l.size && l.size !== 'One size' ? ' / ' + l.size : ''}) x${l.qty}`).join(' | '),
            total,
            currency: 'EGP',
            payment_method: pay,
            transfer_ref: ref.trim(),
            status: 'new',
            lang: ar ? 'ar' : 'en',
        };
        try {
            const res = await fetch(`${SHOP.supabaseUrl}/rest/v1/orders`, {
                method: 'POST',
                headers: { apikey: SHOP.supabaseKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
                body: JSON.stringify(row),
            });
            if (!res.ok) throw new Error(String(res.status));
            onPlaced({ id, total, payment: pay });
        } catch (e) {
            setError(tr('Order did not go through. Check your connection and try again.'));
        } finally {
            setSending(false);
        }
    };

    return (
        <AxDialog open={open} onClose={onClose} labelledBy="ax-checkout-title">
            <div className="ax-dialog-inner">
                <button type="button" className="ax-dialog-close" onClick={onClose} aria-label={tr('Close')}>{tr('Close')}</button>
                <h2 className="ax-item-title" id="ax-checkout-title">{tr('Checkout')}</h2>
                <p className="ax-total"><span>{tr('Total')}</span><strong>{egp(total)}</strong></p>
                <div className="ax-form">
                    <label className="ax-form-row"><span>{tr('Full name')}</span>
                        <input className="ax-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                    </label>
                    <label className="ax-form-row"><span>{tr('Mobile number')}</span>
                        <input className="ax-input" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 11))} inputMode="numeric" placeholder="01xxxxxxxxx" autoComplete="tel" dir="ltr" />
                    </label>
                    <label className="ax-form-row"><span>{tr('Governorate')}</span>
                        <select className="ax-input" value={gov} onChange={(e) => setGov(e.target.value)}>
                            <option value="">{tr('Choose')}</option>
                            {governorates.map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </label>
                    <label className="ax-form-row"><span>{tr('Address')}</span>
                        <textarea className="ax-input" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder={tr('Street, building, floor, landmark')} />
                    </label>
                    <label className="ax-form-row"><span>{tr('Notes (optional)')}</span>
                        <input className="ax-input" value={notes} onChange={(e) => setNotes(e.target.value)} />
                    </label>
                </div>
                <span className="ax-field-label">{tr('Payment')}</span>
                <div className="ax-pay">
                    <button type="button" className={`ax-pay-opt${pay === 'cod' ? ' is-on' : ''}`} onClick={() => setPay('cod')}>
                        <strong>{tr('Cash on delivery')}</strong>
                        <span>{tr('You pay the courier when the order arrives.')}</span>
                    </button>
                    <button type="button" className={`ax-pay-opt${pay === 'wallet' ? ' is-on' : ''}`} disabled={!walletReady} onClick={() => walletReady && setPay('wallet')}>
                        <strong>{SHOP.instapay && !SHOP.vodafoneCash ? tr('InstaPay') : tr('Vodafone Cash')}</strong>
                        <span>{walletReady ? tr('Transfer the total to the number shown, then place the order. We confirm with you.') : tr('Opens once the shop wallet number is added.')}</span>
                    </button>
                    <button type="button" className={`ax-pay-opt${pay === 'card' ? ' is-on' : ''}`} disabled={!SHOP.cardEnabled} onClick={() => SHOP.cardEnabled && setPay('card')}>
                        <strong>{tr('Visa / Mastercard')}</strong>
                        <span>{SHOP.cardEnabled ? tr('Pay by card on the secure checkout page.') : tr('Opens after the payment account is approved.')}</span>
                    </button>
                </div>
                {pay === 'wallet' ? (
                    <div className="ax-pay-box">
                        <p>{tr('Send')} <strong>{egp(total)}</strong> {tr('to')} <strong dir="ltr">{SHOP.vodafoneCash || SHOP.instapay}</strong></p>
                        <p>{tr('Keep the transfer screenshot. We ask for it when we confirm your order.')}</p>
                        <label className="ax-form-row"><span>{tr('Transfer number or reference (optional)')}</span>
                            <input className="ax-input" value={ref} onChange={(e) => setRef(e.target.value)} dir="ltr" />
                        </label>
                    </div>
                ) : null}
                {error ? <p className="ax-error">{error}</p> : null}
                <button type="button" className="ax-cta" onClick={submit} disabled={!valid || sending}>
                    {sending ? tr('Sending…') : tr('Place the order')}
                </button>
                <p className="ax-hint">{tr('We call or message you on the number above to confirm delivery.')}</p>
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
    const [catalog, setCatalog] = useState<Product[]>(products);
    const [checkoutOpen, setCheckoutOpen] = useState(false);
    const [order, setOrder] = useState<PlacedOrder | null>(null);
    useEffect(() => {
        if (!SHOP.supabaseUrl) return;
        let alive = true;
        fetch(`${SHOP.supabaseUrl}/rest/v1/products?select=*&order=sort.asc`, { headers: { apikey: SHOP.supabaseKey } })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
            .then((rows: any[]) => {
                if (!alive || !Array.isArray(rows) || !rows.length) return;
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
            .catch(() => {});
        return () => { alive = false; };
    }, []);
    const [guideOpen, setGuideOpen] = useState(false);
    const [faqOpen, setFaqOpen] = useState(0);
    const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const shown = catalog.filter((product) => cat === 'All' || product.cat === cat);
    const [openItem, setOpenItem] = useState<Product | null>(null);
    const [pickedSize, setPickedSize] = useState('');
    const [pickedQty, setPickedQty] = useState(1);
    const [added, setAdded] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);

    useEffect(() => {
        const el = root.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;
        const targets = Array.from(el.querySelectorAll<HTMLElement>('.ax-ticker, .ax-statement, .ax-section-head, .ax-facts, .ax-foot, .ax-section > p, .ax-grid > *, .ax-note'));
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) { e.target.classList.add('ax-in'); io.unobserve(e.target); }
            });
        }, { threshold: 0.12 });
        targets.forEach((t, i) => { t.classList.add('ax-reveal'); t.style.transitionDelay = `${(i % 3) * 90}ms`; io.observe(t); });
        el.classList.add('ax-anim');
        return () => io.disconnect();
    }, []);

    const count = cart.reduce((sum, line) => sum + line.qty, 0);
    const total = cart.reduce((sum, line) => sum + line.qty * line.price, 0);

    const openProduct = (product: Product) => {
        setOpenItem(product);
        setPickedSize(product.sizes.length ? '' : 'One size');
        setPickedQty(1);
        setAdded(false);
    };

    const addToCart = () => {
        if (!openItem || !saved.ready) return;
        if (openItem.sizes.length && !pickedSize) return;
        const size = pickedSize || 'One size';
        const key = `${openItem.number}-${size}`;
        setCart((lines) => {
            const found = lines.find((line) => line.key === key);
            if (found) return lines.map((line) => (line.key === key ? { ...line, qty: Math.min(9, line.qty + pickedQty) } : line));
            return [...lines, { key, number: openItem.number, title: openItem.title, meta: openItem.meta, price: openItem.price, size, qty: pickedQty }];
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

    return <FileCard>
        <div className={`ax${ar ? ' is-ar' : ''}`} ref={root} dir={ar ? 'rtl' : 'ltr'} lang={ar ? 'ar' : 'en'}>

            <div className="ax-bar" id="ax-top">
                <span className="ax-bar-word">A X W E A R</span>
                <span className="ax-bar-right">
                    <button type="button" className="ax-lang" onClick={() => { if (langSaved.ready) setLang(ar ? 'en' : 'ar'); }} aria-label={ar ? 'Switch to English' : 'التبديل للعربية'}>{ar ? 'EN' : 'عربي'}</button>
                    <button type="button" className="ax-cart-btn" onClick={() => setCartOpen(true)}>
                        {ar ? 'الشنطة' : 'Bag'}{count ? ` · ${count}` : ''}
                    </button>
                </span>
            </div>

            <nav className="ax-nav" aria-label={ar ? 'الأقسام' : 'Sections'}>
                <button type="button" onClick={() => go('ax-shop')}>{tr('Shop')}</button>
                <button type="button" onClick={() => go('ax-look')}>{tr('Lookbook')}</button>
                <button type="button" onClick={() => go('ax-house')}>{tr('About')}</button>
                <button type="button" onClick={() => go('ax-info')}>{tr('Size and delivery')}</button>
                <button type="button" onClick={() => go('ax-faq')}>{tr('FAQ')}</button>
                <button type="button" onClick={() => go('ax-contact')}>{tr('Contact')}</button>
            </nav>

            <header className="ax-hero">
                <div className="ax-hero-brand">
                    <img className="ax-logo" src={logo} alt="AX WEAR — Egyptian. Authentic. Timeless." />
                </div>
                <div className="ax-hero-media">
                    <img className="ax-hero-photo" src={hero} alt="Model in a black AX WEAR hoodie in a dark studio" />
                    <div className="ax-hero-scrim" />
                    <div className="ax-hero-copy">
                        <p className="ax-eyebrow">{tr('Winter ’27 · First drop')}</p>
                        <h1 className="ax-display">{ar ? <>الدروب<br />٠١</> : <>Drop<br />01</>}</h1>
                        <p className="ax-lead">{tr('Premium Egyptian streetwear. Heavyweight essentials, cut clean, made to outlast the season.')}</p>
                        <button type="button" className="ax-hero-cta" onClick={() => go('ax-shop')}>{tr('Shop the drop')}</button>
                    </div>
                </div>
            </header>

            <div className="ax-ticker">
                <span>{ar ? 'مصري' : 'Egyptian'}</span><span className="ax-dot">·</span>
                <span>{ar ? 'أصيل' : 'Authentic'}</span><span className="ax-dot">·</span>
                <span>{ar ? 'خالد' : 'Timeless'}</span>
            </div>

            <p className="ax-statement">{tr('Six pieces. Black, bone and grey. Nothing else.')}</p>

            <section className="ax-section" id="ax-shop">
                <div className="ax-section-head">
                    <span className="ax-index">01</span>
                    <h2 className="ax-h2">{tr('The drop')}</h2>
                    <span className="ax-count">{tr('Six pieces')}</span>
                </div>
                <div className="ax-chips ax-filter" role="group" aria-label="Filter by category">
                    {categories.map((name) => (
                        <button type="button" key={name} className={`ax-chip${cat === name ? ' is-on' : ''}`} aria-pressed={cat === name} onClick={() => setCat(name)}>{tr(name)}</button>
                    ))}
                </div>
                <div className="ax-grid">
                    {shown.map((product) => (
                        <button type="button" className="ax-tile" key={product.number} onClick={() => openProduct(product)}>
                            <span className="ax-tile-media">
                                <img src={product.photo} alt={product.alt} style={product.position ? { objectPosition: product.position } : undefined} />
                                <span className="ax-tile-num">{product.number}</span>
                            </span>
                            <span className="ax-tile-copy">
                                <span className="ax-tile-name">{product.title}</span>
                                <span className="ax-tile-price">{egp(product.price)}</span>
                                <span className="ax-tile-meta">AX WEAR · {tr(product.meta)}</span>
                            </span>
                        </button>
                    ))}
                </div>
                <p className="ax-note">{tr('Tap a piece, pick a size and add it to your bag. Orders placed here are saved and the team confirms them with you. Prices and photos are still drafts.')}</p>
            </section>

            <section className="ax-section" id="ax-look">
                <div className="ax-section-head">
                    <span className="ax-index">02</span>
                    <h2 className="ax-h2">{tr('Lookbook')}</h2>
                    <span className="ax-count">{tr('Winter ’27')}</span>
                </div>
                <div className="ax-look">
                    {lookbook.map((shot) => (
                        <figure key={shot.cap} className="ax-shot">
                            <img src={shot.src} alt={shot.alt} />
                            <figcaption>{shot.cap}</figcaption>
                        </figure>
                    ))}
                </div>
            </section>

            <section className="ax-section" id="ax-house">
                <div className="ax-section-head">
                    <span className="ax-index">03</span>
                    <h2 className="ax-h2">{tr('The house')}</h2>
                </div>
                <Paragraph>{tr('AX WEAR is an Egyptian streetwear house built on three words: Egyptian, authentic, timeless. Heavyweight fabrics, clean cuts, no noise.')}</Paragraph>
                <div className="ax-facts"><Facts items={houseFacts.map((f) => ({ label: tr(f.label), value: tr(f.value) }))} /></div>
            </section>

            <section className="ax-section" id="ax-info">
                <div className="ax-section-head">
                    <span className="ax-index">04</span>
                    <h2 className="ax-h2">{tr('Size and delivery')}</h2>
                </div>
                <div className="ax-table-wrap">
                    <table className="ax-table">
                        <thead><tr><th>{ar ? 'المقاس' : 'Size'}</th><th>{tr('Chest')}</th><th>{tr('Length')}</th><th>{tr('Sleeve')}</th></tr></thead>
                        <tbody>
                            {sizeGuide.map((row) => (
                                <tr key={row.size}><td>{row.size}</td><td>{row.chest}</td><td>{row.length}</td><td>{row.sleeve}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="ax-note ax-in">{tr('Garment measurements in cm, laid flat and doubled for chest. The cap is one size, adjustable.')}</p>
                <div className="ax-facts"><Facts items={delivery.map((f) => ({ label: tr(f.label), value: tr(f.value) }))} /></div>
            </section>

            <section className="ax-section" id="ax-faq">
                <div className="ax-section-head">
                    <span className="ax-index">05</span>
                    <h2 className="ax-h2">{tr('Questions')}</h2>
                </div>
                <ul className="ax-faq">
                    {faqs.map((item, i) => (
                        <li key={item.q}>
                            <button type="button" className="ax-faq-q" aria-expanded={faqOpen === i + 1} onClick={() => setFaqOpen(faqOpen === i + 1 ? 0 : i + 1)}>
                                <span>{tr(item.q)}</span><span aria-hidden="true">{faqOpen === i + 1 ? '−' : '+'}</span>
                            </button>
                            {faqOpen === i + 1 ? <p className="ax-faq-a">{tr(item.a)}</p> : null}
                        </li>
                    ))}
                </ul>
            </section>

            <section className="ax-section" id="ax-contact">
                <div className="ax-section-head">
                    <span className="ax-index">06</span>
                    <h2 className="ax-h2">{tr('Contact')}</h2>
                </div>
                <p className="ax-contact-line">{tr('Place the order from your bag and the team confirms it with you. The shop WhatsApp number and Instagram will be added here at launch.')}</p>
                <Callout title="Preview build" tone="note">{tr('The model photos are AI stand-ins, and prices, sizes, measurements and terms are drafts. Orders placed here are real: they are saved and the team follows up with you.')}</Callout>
            </section>

            <footer className="ax-foot">
                <p className="ax-foot-mark">A|X</p>
                <p className="ax-foot-name">AX WEAR</p>
                <p className="ax-foot-tag">{tr('Egyptian · Authentic · Timeless')}</p>
                <p className="ax-foot-links"><button type="button" onClick={() => go('ax-shop')}>{tr('Shop')}</button><button type="button" onClick={() => go('ax-info')}>{tr('Size and delivery')}</button><button type="button" onClick={() => go('ax-faq')}>{tr('FAQ')}</button><button type="button" onClick={() => go('ax-contact')}>{tr('Contact')}</button><button type="button" onClick={() => go('ax-top')}>{tr('Back to top')}</button></p>
            </footer>

            <Closing>{tr('Site built 27 Nov 2026. Orders placed here are saved and confirmed by the team.')}</Closing>

            <AxDialog open={!!openItem} onClose={() => setOpenItem(null)} labelledBy="ax-item-title">
                {openItem ? (
                    <div className="ax-dialog-inner">
                        <button type="button" className="ax-dialog-close" onClick={() => setOpenItem(null)} aria-label={tr('Close')}>{tr('Close')}</button>
                        <div className="ax-item">
                            <div className="ax-item-media">
                                <img src={openItem.photo} alt={openItem.alt} style={openItem.position ? { objectPosition: openItem.position } : undefined} />
                                <span className="ax-tile-num">{openItem.number}</span>
                            </div>
                            <div className="ax-item-copy">
                                <p className="ax-item-eyebrow">AX WEAR · {tr(openItem.meta)}</p>
                                <h2 className="ax-item-title" id="ax-item-title">{openItem.title}</h2>
                                <p className="ax-item-price">{egp(openItem.price)}</p>
                                <p className="ax-item-note">{tr(openItem.note)}</p>
                                <dl className="ax-item-facts">
                                    {openItem.details.map((detail) => (
                                        <div key={detail.label}><dt>{tr(detail.label)}</dt><dd>{tr(detail.value)}</dd></div>
                                    ))}
                                </dl>
                                {openItem.sizes.length ? (
                                    <div className="ax-field">
                                        <span className="ax-field-label">{tr('Size')} <button type="button" className="ax-link" onClick={() => { setOpenItem(null); setTimeout(() => go('ax-info'), 50); }}>{tr('Size guide')}</button></span>
                                        <div className="ax-chips">
                                            {openItem.sizes.map((size) => (
                                                <button
                                                    type="button"
                                                    key={size}
                                                    className={`ax-chip${pickedSize === size ? ' is-on' : ''}`}
                                                    aria-pressed={pickedSize === size}
                                                    onClick={() => { setPickedSize(size); setAdded(false); }}
                                                >
                                                    {size}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <p className="ax-field-label">{tr('One size')}</p>
                                )}
                                <div className="ax-field ax-field-row">
                                    <span className="ax-field-label">{tr('Quantity')}</span>
                                    <span className="ax-stepper">
                                        <button type="button" onClick={() => setPickedQty((q) => Math.max(1, q - 1))} aria-label="Fewer">−</button>
                                        <span>{pickedQty}</span>
                                        <button type="button" onClick={() => setPickedQty((q) => Math.min(9, q + 1))} aria-label="More">+</button>
                                    </span>
                                </div>
                                <button type="button" className="ax-cta" onClick={addToCart} disabled={openItem.sizes.length > 0 && !pickedSize}>
                                    {added ? tr('Added to bag') : tr('Add to bag')}
                                </button>
                                {openItem.sizes.length && !pickedSize ? <p className="ax-hint">{tr('Pick a size first.')}</p> : null}
                                <div className="ax-also">
                                    <span className="ax-field-label">{tr('Complete the look')}</span>
                                    <div className="ax-also-row">
                                        {catalog.filter((p) => p.number !== openItem.number && p.cat !== openItem.cat).slice(0, 3).map((p) => (
                                            <button type="button" key={p.number} className="ax-also-item" onClick={() => { openProduct(p); document.querySelector('.ax-dialog[open]')?.scrollTo(0, 0); }}>
                                                <img src={p.photo} alt={p.alt} style={p.position ? { objectPosition: p.position } : undefined} />
                                                <span>{p.title}</span>
                                                <span>{egp(p.price)}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {added ? (
                                    <button type="button" className="ax-link" onClick={() => { setOpenItem(null); setCartOpen(true); }}>{tr('View bag')}</button>
                                ) : null}
                            </div>
                        </div>
                    </div>
                ) : null}
            </AxDialog>

            <AxDialog open={cartOpen} onClose={() => setCartOpen(false)} labelledBy="ax-bag-title">
                <div className="ax-dialog-inner">
                    <button type="button" className="ax-dialog-close" onClick={() => setCartOpen(false)} aria-label={tr('Close')}>{tr('Close')}</button>
                    <h2 className="ax-item-title" id="ax-bag-title">{tr('Your bag')}</h2>
                    {cart.length === 0 ? (
                        <p className="ax-item-note">{tr('Nothing in the bag yet. Tap a piece to add it.')}</p>
                    ) : (
                        <>
                            <ul className="ax-bag">
                                {cart.map((line) => (
                                    <li key={line.key} className="ax-bag-row">
                                        <span className="ax-bag-name">
                                            <strong>{line.title}</strong>
                                            <button type="button" className="ax-remove" onClick={() => setCart((lines) => lines.filter((l) => l.key !== line.key))}>{tr('Remove')}</button>
                                            <span>{tr(line.meta)}{line.size && line.size !== 'One size' ? ` · ${ar ? 'مقاس' : 'Size'} ${line.size}` : ''}</span>
                                        </span>
                                        <span className="ax-stepper">
                                            <button type="button" onClick={() => changeQty(line.key, -1)} aria-label={`Fewer ${line.title}`}>−</button>
                                            <span>{line.qty}</span>
                                            <button type="button" onClick={() => changeQty(line.key, 1)} aria-label={`More ${line.title}`}>+</button>
                                        </span>
                                        <span className="ax-bag-price">{egp(line.price * line.qty)}</span>
                                    </li>
                                ))}
                            </ul>
                            <p className="ax-total"><span>{tr('Total')}</span><strong>{egp(total)}</strong></p>
                            <button type="button" className="ax-cta" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>{tr('Complete order')}</button>
                            <button type="button" className="ax-link" onClick={() => setCartOpen(false)}>{tr('Continue shopping')}</button>
                            <p className="ax-hint">{tr('Cash on delivery or Vodafone Cash. The order is saved and the team confirms it with you.')}</p>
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
                onPlaced={(placed) => { setOrder(placed); setCart([]); setCheckoutOpen(false); setCartOpen(false); }}
            />

            <AxDialog open={!!order} onClose={() => setOrder(null)} labelledBy="ax-done-title">
                <div className="ax-dialog-inner">
                    <button type="button" className="ax-dialog-close" onClick={() => setOrder(null)} aria-label={tr('Close')}>{tr('Close')}</button>
                    <h2 className="ax-item-title" id="ax-done-title">{tr('Order received')}</h2>
                    <p className="ax-order-id">{order?.id}</p>
                    <p className="ax-item-note">{tr('Keep this number. We will contact you to confirm delivery.')}</p>
                    {order?.payment === 'wallet' ? (
                        <div className="ax-pay-box">
                            <p>{tr('Transfer')} <strong>{egp(order.total)}</strong> {tr('to')} <strong dir="ltr">{SHOP.vodafoneCash || SHOP.instapay}</strong></p>
                            <p>{tr('Keep the transfer screenshot. We ask for it when we confirm your order.')}</p>
                        </div>
                    ) : null}
                    <p className="ax-total"><span>{tr('Total')}</span><strong>{egp(order?.total || 0)}</strong></p>
                    <button type="button" className="ax-cta" onClick={() => setOrder(null)}>{tr('Continue shopping')}</button>
                </div>
            </AxDialog>
        </div>
    </FileCard>;
}
