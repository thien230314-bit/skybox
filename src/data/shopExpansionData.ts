import { Garment, RackGroup } from '../types/atelier';

const uw = (id: string, w = 1100, extra = '') =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=85${extra}`;

const WOMENS_LOOKS = {
  blouse1: uw('1515886657613-9f3515b0c78f', 1000),
  blouse2: uw('1509631179647-0177331693ae', 1000),
  coat1: uw('1539109136881-3be0616acf4b', 1000),
  coat2: uw('1603189343302-e603f7add05a', 1000),
  coat3: uw('1554412933-514a83d2f3c8', 1000),
  knit1: uw('1539109136881-3be0616acf4b', 1000),
  knit2: uw('1558769132-cb1aea458c5e', 1000),
  dress1: uw('1566174053879-31528523f8ae', 1000),
  dress2: uw('1595777457583-95e059d581b8', 1000),
  dress3: uw('1572804013309-59a88b7e92f1', 1000),
  street1: uw('1529139574466-a303027c1d8b', 1000),
  hoodieW1: uw('1515886657613-9f3515b0c78f', 1000),
  hoodieW2: uw('1529139574466-a303027c1d8b', 1000),
  teeW1: uw('1509631179647-0177331693ae', 1000),
  teeW2: uw('1558769132-cb1aea458c5e', 1000),
};

function makeWomensGarment(
  id: string,
  code: string,
  name: string,
  subtitle: string,
  category: Exclude<Garment['category'], 'Tất cả'>,
  colorway: string,
  cutoutUrl: string,
  price: number,
  rackGroup: 'nu-so-mi' | 'nu-len-khoac' | 'nu-dam' | 'nu-quan-dai' | 'nu-chan-vay',
  sizes: string[],
  model1Url: string,
  model2Url: string,
  tag?: Garment['tag'],
  weight = '220 GSM',
  composition = 'Cotton Lụa Tơ Tằm & Tencel Thoáng Nhẹ',
  fitNote = 'Phom cắt chiết eo mềm mại tôn đường cong tự nhiên.',
  colorVariants?: Garment['colorVariants']
): Garment {
  const sideUrl = cutoutUrl.includes('-front.png')
    ? cutoutUrl.replace(/-front\.png$/, '-side.png')
    : cutoutUrl.replace(/\.png$/, '-side.png');
  return {
    id,
    code,
    name,
    subtitle,
    category,
    price,
    tag,
    drop: 'DROP 02',
    composition,
    weight,
    origin: 'Thiết kế tại Sài Gòn',
    colorway,
    colorVariants,
    sizes,
    gender: 'nu',
    fitNote,
    description: `${name} — ${subtitle}. Cắt rập riêng theo phom dáng phụ nữ Việt, tôn tỷ lệ vai – eo – hông thanh thoát.`,
    fabricNote: 'Bề mặt vải mềm rũ, thoáng khí và ít nhăn khi vận động cả ngày.',
    rackGroup,
    cutout: { cutoutUrl, sideCutoutUrl: sideUrl },
    angles: [
      { label: 'Chính diện', src: cutoutUrl },
      { label: 'Trên người mẫu', src: model1Url },
      { label: 'Phối đồ thực tế', src: model2Url },
      { label: 'Góc nghiêng 3/4', src: sideUrl },
    ],
  };
}

function makeWomensShirtRack(): Garment[] {
  const shirtVariants: Garment['colorVariants'] = [
    { name: 'Trắng Kem Lụa', hex: '#F5F1EA', cutoutUrl: '/cutouts/w-shirt-ivory.png', sideCutoutUrl: '/cutouts/w-shirt-ivory-side.png' },
    { name: 'Hồng Phấn Dusty', hex: '#E4C2C6', cutoutUrl: '/cutouts/w-shirt-blush.png', sideCutoutUrl: '/cutouts/w-shirt-blush-side.png' },
    { name: 'Xanh Bầu Trời', hex: '#B4D0E6', cutoutUrl: '/cutouts/w-shirt-sky.png', sideCutoutUrl: '/cutouts/w-shirt-sky-side.png' },
    { name: 'Xanh Bạc Hà Sage', hex: '#B0C6B4', cutoutUrl: '/cutouts/w-shirt-sage.png', sideCutoutUrl: '/cutouts/w-shirt-sage-side.png' },
  ];
  return [
    makeWomensGarment('w-shirt-01', 'NS-01', 'Sơ Mi Lụa Tencel Chiết Eo Trắng Sữa', 'Cổ đức mảnh · Chiết eo tôn dáng công sở', 'Áo sơ mi', 'Trắng Kem Lụa', '/cutouts/w-shirt-ivory.png', 950000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse1, WOMENS_LOOKS.blouse2, 'BÁN CHẠY', '185 GSM', '80% Tencel Lụa, 20% Cotton Mịn', 'Vai vừa gọn, chiết eo 2 ly sau lưng giúp tôn vòng eo con kiến.', shirtVariants),
    makeWomensGarment('w-shirt-02', 'NS-02', 'Áo Kiểu Poplin Hồng Phấn Dusty Blush', 'Cổ nhọn thanh lịch · Gấu vạt lượn mềm', 'Áo sơ mi', 'Hồng Phấn Dusty', '/cutouts/w-shirt-blush.png', 980000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse2, WOMENS_LOOKS.blouse1, 'MỚI VỀ', '190 GSM', 'Cotton Poplin Nhật Ánh Lụa', 'Màu hồng phấn dịu mắt tôn da sáng rạng rỡ, hợp sơ vin chân váy midi.', shirtVariants),
    makeWomensGarment('w-shirt-03', 'NS-03', 'Sơ Mi Xanh Bầu Trời Phom Ôm Nhẹ', 'Cổ trụ tinh giản · Nẹp cúc ẩn', 'Áo sơ mi', 'Xanh Bầu Trời', '/cutouts/w-shirt-sky.png', 920000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse1, WOMENS_LOOKS.street1, 'BÁN CHẠY', '195 GSM'),
    makeWomensGarment('w-shirt-04', 'NS-04', 'Sơ Mi Linen Xanh Bạc Hà Sage Mát Lạnh', 'Chất đũi lụa thoáng mát mùa hè', 'Áo sơ mi', 'Xanh Bạc Hà Sage', '/cutouts/w-shirt-sage.png', 960000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.street1, WOMENS_LOOKS.blouse2, undefined, '180 GSM'),
    makeWomensGarment('w-shirt-05', 'NS-05', 'Áo Sơ Mi Nâu Trà Sữa Mocha Chiết Eo', 'Cúc ngọc trai · Hợp quần Palazzo kem', 'Áo sơ mi', 'Nâu Trà Mocha', '/cutouts/w-shirt-mocha.png', 990000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse2, WOMENS_LOOKS.coat1, 'MỚI VỀ', '200 GSM'),
    makeWomensGarment('w-shirt-06', 'NS-06', 'Sơ Mi Đen Noir Cổ Nhọn Quyến Rũ', 'Vải rũ mịn không nhăn · Đi làm & tiệc tối', 'Áo sơ mi', 'Đen Noir', '/cutouts/w-shirt-noir.png', 980000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat2, WOMENS_LOOKS.dress1, 'BÁN CHẠY', '195 GSM'),
    makeWomensGarment('w-shirt-07', 'NS-07', 'Áo Kiểu Tơ Tằm Kem Ngà Tay Bồng Nhẹ', 'Độ rũ mềm nữ tính · Cổ chữ V tinh tế', 'Áo sơ mi', 'Trắng Kem', '/cutouts/w-shirt-ivory.png', 1050000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse1, WOMENS_LOOKS.dress1, 'GIỚI HẠN', '175 GSM'),
    makeWomensGarment('w-shirt-08', 'NS-08', 'Sơ Mi Cropped Hồng Phấn Cạp Eo Cao', 'Chiều dài vừa chạm cạp quần ống loe', 'Áo sơ mi', 'Hồng Phấn', '/cutouts/w-shirt-blush.png', 940000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse2, WOMENS_LOOKS.street1, undefined, '190 GSM'),
    makeWomensGarment('w-shirt-09', 'NS-09', 'Sơ Mi Oxford Nữ Xanh Pastel Mềm', 'Thêu chữ ký Skybox ở cổ tay áo', 'Áo sơ mi', 'Xanh Pastel', '/cutouts/w-shirt-sky.png', 910000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.street1, WOMENS_LOOKS.blouse1, undefined, '195 GSM'),
    makeWomensGarment('w-shirt-10', 'NS-10', 'Áo Sơ Mi Dáng Suông Nhẹ Xanh Lá Xô Thơm', 'Phối đẹp cùng chân váy chữ A & quần trắng', 'Áo sơ mi', 'Xanh Sage', '/cutouts/w-shirt-sage.png', 950000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse1, WOMENS_LOOKS.coat1, 'MỚI VỀ', '185 GSM'),
    makeWomensGarment('w-shirt-11', 'NS-11', 'Sơ Mi Lụa Nâu Latte Khuy Sừng Nhỏ', 'Ánh lụa satin mờ sang trọng công sở', 'Áo sơ mi', 'Nâu Latte', '/cutouts/w-shirt-mocha.png', 1020000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat1, WOMENS_LOOKS.blouse2, undefined, '190 GSM'),
    makeWomensGarment('w-shirt-12', 'NS-12', 'Áo Sơ Mi Kiểu Đen Tuyền Cổ Trụ Minimal', 'Đường cắt gọn gàng ôm nhẹ phần eo', 'Áo sơ mi', 'Đen Tuyền', '/cutouts/w-shirt-noir.png', 960000, 'nu-so-mi', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat2, WOMENS_LOOKS.coat3, undefined, '195 GSM'),
  ];
}

function makeWomensKnitCoatRack(): Garment[] {
  const cardiVariants: Garment['colorVariants'] = [
    { name: 'Đỏ Cherry', hex: '#6C1720', cutoutUrl: '/cutouts/garment-09.png', sideCutoutUrl: '/cutouts/garment-09-side.png' },
    { name: 'Đen Tuyền', hex: '#1C1C1E', cutoutUrl: '/cutouts/cardigan-black.png', sideCutoutUrl: '/cutouts/cardigan-black-side.png' },
    { name: 'Nâu Espresso', hex: '#44342C', cutoutUrl: '/cutouts/garment-06.png', sideCutoutUrl: '/cutouts/garment-06-side.png' },
  ];
  return [
    makeWomensGarment('w-knit-01', 'NK-01', 'Cardigan Len Dệt Kim Đỏ Cherry Nữ', 'Dáng lửng ôm nhẹ · Khuy sừng thanh lịch', 'Áo khoác', 'Đỏ Cherry', '/cutouts/garment-09.png', 1890000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress1, WOMENS_LOOKS.knit1, 'BÁN CHẠY', '390 GSM', '75% Merino Wool, 25% Cashmere', 'Khoác ngoài váy hai dây hoặc sơ mi trắng đều rất thanh lịch.', cardiVariants),
    makeWomensGarment('w-knit-02', 'NK-02', 'Cardigan Len Đen Khuy Ngọc Cổ Chữ V', 'Dệt gân mịn mềm nhẹ không xù lông', 'Áo khoác', 'Đen Tuyền', '/cutouts/cardigan-black.png', 1820000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.knit1, WOMENS_LOOKS.coat3, 'MỚI VỀ', '380 GSM'),
    makeWomensGarment('w-knit-03', 'NK-03', 'Cardigan Nâu Espresso Phong Cách Parisian', 'Dáng lửng hack chân dài khi mặc cạp cao', 'Áo khoác', 'Nâu Espresso', '/cutouts/garment-06.png', 1850000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.knit1, WOMENS_LOOKS.coat1, 'MỚI VỀ', '390 GSM'),
    makeWomensGarment('w-knit-04', 'NK-04', 'Cardigan Dáng Lửng Đỏ Rượu Khuy Sừng', 'Chạm mịn làn da · Tôn tông da trắng sáng', 'Áo khoác', 'Đỏ Rượu', '/cutouts/garment-09.png', 1920000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress1, WOMENS_LOOKS.coat3, undefined, '390 GSM'),
    makeWomensGarment('w-knit-05', 'NK-05', 'Cardigan Đen Noir Cổ Tim Dệt Mỏng', 'Phối đẹp cùng chân váy chữ A & quần Palazzo', 'Áo khoác', 'Đen Noir', '/cutouts/cardigan-black.png', 1860000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat2, WOMENS_LOOKS.coat3, 'BÁN CHẠY', '380 GSM'),
    makeWomensGarment('w-knit-06', 'NK-06', 'Cardigan Nâu Trà Sữa Dệt Gân 3D', 'Giữ ấm vừa phải cho văn phòng máy lạnh', 'Áo khoác', 'Nâu Trà Sữa', '/cutouts/garment-06.png', 1890000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat1, WOMENS_LOOKS.knit2, undefined, '400 GSM'),
    makeWomensGarment('w-knit-07', 'NK-07', 'Cardigan Đỏ Burgundy Cổ V Khoác Nhẹ', 'Màu đỏ trầm quyến rũ dịp lễ hội cuối năm', 'Áo khoác', 'Đỏ Burgundy', '/cutouts/garment-09.png', 1950000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress1, WOMENS_LOOKS.blouse2, 'GIỚI HẠN', '400 GSM'),
    makeWomensGarment('w-knit-08', 'NK-08', 'Cardigan Len Đen Tay Bồng Nhẹ Nữ Tính', 'Bo tay ôm gọn · Cài cúc mặc như áo lẻ', 'Áo khoác', 'Đen Tuyền', '/cutouts/cardigan-black.png', 1840000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.knit1, WOMENS_LOOKS.blouse1, undefined, '380 GSM'),
    makeWomensGarment('w-knit-09', 'NK-09', 'Cardigan Nâu Sôcôla Dáng Ngắn Minimal', 'Nhẹ êm trên vai · Phối đẹp với quần kem ngà', 'Áo khoác', 'Nâu Sôcôla', '/cutouts/garment-06.png', 1880000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.knit2, WOMENS_LOOKS.coat1, undefined, '390 GSM'),
    makeWomensGarment('w-knit-10', 'NK-10', 'Cardigan Len Cashmere Đỏ Ruby Nữ', 'Dệt kim mịn cao cấp · Không ngứa cổ', 'Áo khoác', 'Đỏ Ruby', '/cutouts/garment-09.png', 1990000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress2, WOMENS_LOOKS.dress1, 'MỚI VỀ', '390 GSM'),
    makeWomensGarment('w-knit-11', 'NK-11', 'Cardigan Len Đen Cổ V Công Sở Thanh Lịch', 'Thiết kế basic không thể thiếu trong tủ đồ', 'Áo khoác', 'Đen Classic', '/cutouts/cardigan-black.png', 1790000, 'nu-len-khoac', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat3, WOMENS_LOOKS.knit1, 'BÁN CHẠY', '380 GSM'),
  ];
}

function makeWomensDressRack(): Garment[] {
  const dressVariants: Garment['colorVariants'] = [
    { name: 'Trắng Kem Lụa', hex: '#F3ECDE', cutoutUrl: '/cutouts/w-dress-ivory.png', sideCutoutUrl: '/cutouts/w-dress-ivory-side.png' },
    { name: 'Đỏ Rượu Burgundy', hex: '#7C222E', cutoutUrl: '/cutouts/w-dress-burgundy.png', sideCutoutUrl: '/cutouts/w-dress-burgundy-side.png' },
    { name: 'Đen Tuyền Noir', hex: '#18191D', cutoutUrl: '/cutouts/w-dress-noir.png', sideCutoutUrl: '/cutouts/w-dress-noir-side.png' },
    { name: 'Hồng Phấn Dusty', hex: '#E4C0C4', cutoutUrl: '/cutouts/w-dress-blush.png', sideCutoutUrl: '/cutouts/w-dress-blush-side.png' },
  ];
  return [
    makeWomensGarment('w-dress-01', 'ND-01', 'Đầm Midi Lụa Thắt Nơ Eo Trắng Kem Ngà', 'Chiết eo cao thắt nơ · Tà xòe chữ A thướt tha', 'Váy & Phụ kiện', 'Trắng Kem Lụa', '/cutouts/w-dress-ivory.png', 2450000, 'nu-dam', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress2, WOMENS_LOOKS.dress3, 'BÁN CHẠY', '240 GSM', '75% Lụa Tencel Mulberry, 25% Cotton Mịn', 'Cắt cúp liền thân chiết eo cao giúp tôn chân dài và che hông rất tinh tế.', dressVariants),
    makeWomensGarment('w-dress-02', 'ND-02', 'Đầm Dự Tiệc Lụa Đỏ Rượu Burgundy Thắt Eo', 'Tông đỏ rượu tôn da sáng · Dự tiệc & lễ hội', 'Váy & Phụ kiện', 'Đỏ Rượu Burgundy', '/cutouts/w-dress-burgundy.png', 2590000, 'nu-dam', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress1, WOMENS_LOOKS.dress2, 'BÁN CHẠY', '250 GSM', 'Lụa Tơ Tằm Pha Tencel Ánh Mờ', 'Phom chữ A rũ tự nhiên theo bước đi, dây đai bản mảnh buộc nơ tùy chỉnh.', dressVariants),
    makeWomensGarment('w-dress-03', 'ND-03', 'Đầm Dài Công Sở Đen Noir Cổ Tròn Dáng Xòe', 'Tay dài măng sét · Thanh lịch từ sáng đến tối', 'Váy & Phụ kiện', 'Đen Tuyền Noir', '/cutouts/w-dress-noir.png', 2490000, 'nu-dam', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat2, WOMENS_LOOKS.dress1, 'MỚI VỀ', '260 GSM', 'Vải Tuytsi Lụa Hàn Quốc Ít Nhăn', 'Che khuyết điểm bắp tay và vòng hai hiệu quả, giữ dáng thanh thoát cả ngày.', dressVariants),
    makeWomensGarment('w-dress-04', 'ND-04', 'Đầm Midi Hồng Phấn Dusty Blush Nơ Eo Mềm', 'Gam hồng pastel ngọt ngào dạo phố cuối tuần', 'Váy & Phụ kiện', 'Hồng Phấn Dusty', '/cutouts/w-dress-blush.png', 2390000, 'nu-dam', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse2, WOMENS_LOOKS.dress3, 'MỚI VỀ', '235 GSM'),
    makeWomensGarment('w-dress-05', 'ND-05', 'Đầm Midi Xanh Bạc Hà Sage Thoáng Mát', 'Lụa Linen mát nhẹ · Tà dài quá bắp chân', 'Váy & Phụ kiện', 'Xanh Bạc Hà Sage', '/cutouts/w-dress-sage.png', 2350000, 'nu-dam', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress3, WOMENS_LOOKS.street1, undefined, '230 GSM'),
    makeWomensGarment('w-dress-06', 'ND-06', 'Đầm Dài Nâu Trà Mocha Cổ Điển Paris', 'Sắc nâu đất trầm ấm · Thắt đai eo thanh mảnh', 'Váy & Phụ kiện', 'Nâu Trà Mocha', '/cutouts/w-dress-mocha.png', 2490000, 'nu-dam', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress2, WOMENS_LOOKS.knit1, 'BÁN CHẠY', '250 GSM'),
    makeWomensGarment('w-dress-07', 'ND-07', 'Đầm Lụa Trắng Sữa Xếp Ly Rũ Dạ Tiệc', 'Ánh lụa nhẹ sang trọng · Có túi ẩn 2 bên hông', 'Váy & Phụ kiện', 'Trắng Sữa', '/cutouts/w-dress-ivory.png', 2650000, 'nu-dam', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress3, WOMENS_LOOKS.dress2, 'GIỚI HẠN', '240 GSM'),
    makeWomensGarment('w-dress-08', 'ND-08', 'Đầm Midi Đỏ Cherry Dài Tay Thắt Đai Lụa', 'Điểm nhấn nổi bật cho những buổi hẹn tối', 'Váy & Phụ kiện', 'Đỏ Cherry', '/cutouts/w-dress-burgundy.png', 2590000, 'nu-dam', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress1, WOMENS_LOOKS.coat3, undefined, '250 GSM'),
    makeWomensGarment('w-dress-09', 'ND-09', 'Đầm Liền Đen Minimalist Cúc Lưng Ẩn', 'Thiết kế tối giản chuẩn Skybox Studio', 'Váy & Phụ kiện', 'Đen Minimal', '/cutouts/w-dress-noir.png', 2490000, 'nu-dam', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat3, WOMENS_LOOKS.coat2, undefined, '260 GSM'),
    makeWomensGarment('w-dress-10', 'ND-10', 'Đầm Midi Hồng Cát Xòe Nhẹ Dự Tiệc Cưới', 'Phom dài thướt tha · Nhẹ tênh trên làn da', 'Váy & Phụ kiện', 'Hồng Cát', '/cutouts/w-dress-blush.png', 2450000, 'nu-dam', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress2, WOMENS_LOOKS.blouse2, 'MỚI VỀ', '235 GSM'),
  ];
}

function makeWomensPalazzoRack(): Garment[] {
  const pantVariants: Garment['colorVariants'] = [
    { name: 'Trắng Kem Ngà', hex: '#ECE5D8', cutoutUrl: '/cutouts/w-pant-cream.png', sideCutoutUrl: '/cutouts/w-pant-cream-side.png' },
    { name: 'Đen Tuyền', hex: '#1A1A1D', cutoutUrl: '/cutouts/w-pant-black.png', sideCutoutUrl: '/cutouts/w-pant-black-side.png' },
    { name: 'Nâu Be Taupe', hex: '#B09E8C', cutoutUrl: '/cutouts/w-pant-taupe.png', sideCutoutUrl: '/cutouts/w-pant-taupe-side.png' },
    { name: 'Hồng Phấn', hex: '#D6B8B6', cutoutUrl: '/cutouts/w-pant-blush.png', sideCutoutUrl: '/cutouts/w-pant-blush-side.png' },
  ];
  return [
    makeWomensGarment('w-pant-01', 'NQ-01', 'Quần Palazzo Cạp Cao Ống Loe Kem Ngà', 'Cạp cao trên rốn 4cm · Che đùi & kéo dài chân', 'Quần dài & Short', 'Trắng Kem Ngà', '/cutouts/w-pant-cream.png', 1550000, 'nu-quan-dai', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse1, WOMENS_LOOKS.coat1, 'BÁN CHẠY', '340 GSM', '75% Tencel Twill, 25% Rayon Cao Cấp', 'Eo chiết cao ôm gọn vòng bụng nhỏ, ống quần loe rũ mềm che bắp chân cực đẹp.', pantVariants),
    makeWomensGarment('w-pant-02', 'NQ-02', 'Quần Tây Nữ Ống Suông Cạp Cao Đen Noir', 'Đường ly dọc tôn dáng chân thon dài', 'Quần dài & Short', 'Đen Tuyền', '/cutouts/w-pant-black.png', 1590000, 'nu-quan-dai', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat2, WOMENS_LOOKS.coat3, 'BÁN CHẠY', '350 GSM', 'Tuytsi Lụa Ít Nhăn Co Giãn 4%', 'Khóa kéo hông tinh gọn không cộm bụng, tạo đường cong hông mềm mại.', pantVariants),
    makeWomensGarment('w-pant-03', 'NQ-03', 'Quần Culottes Xếp Ly Cạp Cao Nâu Taupe', 'Rũ thoáng mát · Diện đẹp đi làm & dạo phố', 'Quần dài & Short', 'Nâu Be Taupe', '/cutouts/w-pant-taupe.png', 1490000, 'nu-quan-dai', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse2, WOMENS_LOOKS.knit1, 'MỚI VỀ', '330 GSM'),
    makeWomensGarment('w-pant-04', 'NQ-04', 'Quần Dài Nữ Ống Loe Hồng Phấn Dusty Rose', 'Tông pastel ngọt ngào · Hợp sơ mi lụa trắng', 'Quần dài & Short', 'Hồng Phấn', '/cutouts/w-pant-blush.png', 1520000, 'nu-quan-dai', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse2, WOMENS_LOOKS.blouse1, 'MỚI VỀ', '335 GSM'),
    makeWomensGarment('w-pant-05', 'NQ-05', 'Quần Jeans Nữ Cạp Cao Ống Loe Chàm Sâu', 'Denim co giãn nhẹ · Nâng hông & tôn eo nhỏ', 'Quần dài & Short', 'Xanh Chàm Indigo', '/cutouts/w-pant-indigo.png', 1650000, 'nu-quan-dai', ['26', '27', '28', '29', '30'], WOMENS_LOOKS.street1, WOMENS_LOOKS.blouse1, 'BÁN CHẠY', '390 GSM'),
    makeWomensGarment('w-pant-06', 'NQ-06', 'Quần Tây Nữ Nâu Espresso Cạp Kép 2 Khuy', 'Phom ống rộng thời thượng phong cách Parisian', 'Quần dài & Short', 'Nâu Espresso', '/cutouts/w-pant-espresso.png', 1590000, 'nu-quan-dai', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat1, WOMENS_LOOKS.knit1, undefined, '350 GSM'),
    makeWomensGarment('w-pant-07', 'NQ-07', 'Quần Palazzo Trắng Sữa Xếp Ly Kép Công Sở', 'Có lớp lót lụa mịn bên trong không lộ nội y', 'Quần dài & Short', 'Trắng Sữa', '/cutouts/w-pant-cream.png', 1620000, 'nu-quan-dai', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse1, WOMENS_LOOKS.coat3, 'MỚI VỀ', '345 GSM'),
    makeWomensGarment('w-pant-08', 'NQ-08', 'Quần Ống Loe Đen Tuyền Xẻ Gấu Trước', 'Độ loe vừa vặn phủ gót khi mang cao gót/sneaker', 'Quần dài & Short', 'Đen Tuyền', '/cutouts/w-pant-black.png', 1580000, 'nu-quan-dai', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat3, WOMENS_LOOKS.dress1, undefined, '350 GSM'),
    makeWomensGarment('w-pant-09', 'NQ-09', 'Quần Suông Nữ Cạp Cao Màu Trà Sữa', 'Cạp chun ẩn sau lưng dễ chịu sau bữa ăn', 'Quần dài & Short', 'Nâu Trà Sữa', '/cutouts/w-pant-taupe.png', 1480000, 'nu-quan-dai', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.knit2, WOMENS_LOOKS.blouse2, undefined, '330 GSM'),
    makeWomensGarment('w-pant-10', 'NQ-10', 'Quần Jeans Bootcut Nữ Xanh Indigo Đậm', 'Ôm gọn đùi trên và loe nhẹ từ đầu gối', 'Quần dài & Short', 'Xanh Chàm', '/cutouts/w-pant-indigo.png', 1620000, 'nu-quan-dai', ['26', '27', '28', '29', '30'], WOMENS_LOOKS.street1, WOMENS_LOOKS.coat1, undefined, '385 GSM'),
    makeWomensGarment('w-pant-11', 'NQ-11', 'Quần Dài Nữ Hồng Cát Cạp Cao Vừa Eo', 'Chất vải rũ mát nhẹ mặc suốt 4 mùa', 'Quần dài & Short', 'Hồng Cát', '/cutouts/w-pant-blush.png', 1490000, 'nu-quan-dai', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse1, WOMENS_LOOKS.knit2, undefined, '330 GSM'),
    makeWomensGarment('w-pant-12', 'NQ-12', 'Quần Dài Ống Rộng Nâu Đậm Khuy Sừng', 'Đường chỉ nổi tinh tế · Hack chiều cao rõ rệt', 'Quần dài & Short', 'Nâu Đậm', '/cutouts/w-pant-espresso.png', 1590000, 'nu-quan-dai', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat1, WOMENS_LOOKS.coat2, 'GIỚI HẠN', '355 GSM'),
  ];
}

function makeWomensSkirtRack(): Garment[] {
  const skirtVariants: Garment['colorVariants'] = [
    { name: 'Trắng Kem Ngà', hex: '#ECE5D8', cutoutUrl: '/cutouts/w-skirt-cream.png', sideCutoutUrl: '/cutouts/w-skirt-cream-side.png' },
    { name: 'Đen Tuyền', hex: '#1A1A1D', cutoutUrl: '/cutouts/w-skirt-black.png', sideCutoutUrl: '/cutouts/w-skirt-black-side.png' },
    { name: 'Nâu Be Taupe', hex: '#B2A08E', cutoutUrl: '/cutouts/w-skirt-taupe.png', sideCutoutUrl: '/cutouts/w-skirt-taupe-side.png' },
    { name: 'Đỏ Rượu Vang', hex: '#762630', cutoutUrl: '/cutouts/w-skirt-burgundy.png', sideCutoutUrl: '/cutouts/w-skirt-burgundy-side.png' },
  ];
  return [
    makeWomensGarment('w-skirt-01', 'NV-01', 'Chân Váy Xếp Ly Chữ A Midi Kem Ngà', 'Cạp cao tôn vòng eo · Độ xòe nhẹ nữ tính', 'Váy & Phụ kiện', 'Trắng Kem Ngà', '/cutouts/w-skirt-cream.png', 1350000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse1, WOMENS_LOOKS.knit2, 'BÁN CHẠY', '310 GSM', 'Cotton Tuytsi Pha Lụa Mềm', 'Dài qua gối thanh lịch, che hông rộng và tôn dáng bắp chân thon gọn.', skirtVariants),
    makeWomensGarment('w-skirt-02', 'NV-02', 'Chân Váy Chữ A Đen Noir Xẻ Tà Sau', 'Phom chữ A đứng dáng · Dễ phối mọi loại áo', 'Váy & Phụ kiện', 'Đen Tuyền', '/cutouts/w-skirt-black.png', 1390000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat3, WOMENS_LOOKS.dress1, 'BÁN CHẠY', '320 GSM', 'Vải Tuytsi Hàn Quốc Không Nhăn', 'Cạp ôm sát eo trên, phần tà dưới mở chữ A giúp bước đi tự nhiên.', skirtVariants),
    makeWomensGarment('w-skirt-03', 'NV-03', 'Chân Váy Midi Nâu Taupe Xếp Nếp Dọc', 'Màu trung tính sang trọng mặc đi làm & cà phê', 'Váy & Phụ kiện', 'Nâu Be Taupe', '/cutouts/w-skirt-taupe.png', 1390000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.knit1, WOMENS_LOOKS.blouse2, 'MỚI VỀ', '315 GSM'),
    makeWomensGarment('w-skirt-04', 'NV-04', 'Chân Váy Xếp Ly Đỏ Rượu Vang Thu Đông', 'Tông đỏ trầm nổi bật khi phối cùng áo len kem', 'Váy & Phụ kiện', 'Đỏ Rượu Vang', '/cutouts/w-skirt-burgundy.png', 1450000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress1, WOMENS_LOOKS.knit1, 'GIỚI HẠN', '320 GSM'),
    makeWomensGarment('w-skirt-05', 'NV-05', 'Chân Váy Denim Chữ A Xanh Indigo Midi', 'Denim wash mềm 11.5oz xẻ trước trẻ trung', 'Váy & Phụ kiện', 'Xanh Denim', '/cutouts/w-skirt-denim.png', 1420000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.street1, WOMENS_LOOKS.blouse1, 'MỚI VỀ', '340 GSM'),
    makeWomensGarment('w-skirt-06', 'NV-06', 'Chân Váy Kaki Xếp Ly Rêu Olive Dáng Midi', 'Có túi chéo 2 bên hông tiện lợi hằng ngày', 'Váy & Phụ kiện', 'Rêu Olive', '/cutouts/w-skirt-olive.png', 1350000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat1, WOMENS_LOOKS.street1, undefined, '315 GSM'),
    makeWomensGarment('w-skirt-07', 'NV-07', 'Chân Váy Xòe Cạp Cao Trắng Sữa Dạo Phố', 'Chiều dài qua bắp chân bay bổng nhẹ nhàng', 'Váy & Phụ kiện', 'Trắng Sữa', '/cutouts/w-skirt-cream.png', 1380000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.blouse2, WOMENS_LOOKS.blouse1, undefined, '300 GSM'),
    makeWomensGarment('w-skirt-08', 'NV-08', 'Chân Váy Công Sở Cạp Cao Đen Khuy Ẩn', 'Đường xếp ly nhẹ phía trước che bụng dưới', 'Váy & Phụ kiện', 'Đen Khuy Ẩn', '/cutouts/w-skirt-black.png', 1390000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat2, WOMENS_LOOKS.coat1, undefined, '320 GSM'),
    makeWomensGarment('w-skirt-09', 'NV-09', 'Chân Váy Midi Xếp Ly Đỏ Burgundy Dạo Phố', 'Cạp cao tôn eo nhỏ · Tà xòe đồng điệu', 'Váy & Phụ kiện', 'Đỏ Burgundy', '/cutouts/w-skirt-burgundy.png', 1420000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.dress1, WOMENS_LOOKS.blouse1, 'MỚI VỀ', '315 GSM'),
    makeWomensGarment('w-skirt-10', 'NV-10', 'Chân Váy Chữ A Tuytsi Kem Cát Công Sở', 'Đứng nếp tự nhiên · Dài qua gối thanh lịch', 'Váy & Phụ kiện', 'Kem Cát', '/cutouts/w-skirt-cream.png', 1390000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.coat3, WOMENS_LOOKS.blouse2, undefined, '315 GSM'),
    makeWomensGarment('w-skirt-11', 'NV-11', 'Chân Váy Denim Wash Bạc Dáng Chữ A', 'Cạp cao phối thắt lưng da mảnh cực hợp', 'Váy & Phụ kiện', 'Xanh Bạc', '/cutouts/w-skirt-denim.png', 1420000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.street1, WOMENS_LOOKS.knit2, undefined, '340 GSM'),
    makeWomensGarment('w-skirt-12', 'NV-12', 'Chân Váy Midi Xếp Ly Nâu Khói Minimal', 'Phối đẹp cùng Cardigan len hoặc sơ mi chiết eo', 'Váy & Phụ kiện', 'Nâu Khói', '/cutouts/w-skirt-taupe.png', 1410000, 'nu-chan-vay', ['XS', 'S', 'M', 'L'], WOMENS_LOOKS.knit1, WOMENS_LOOKS.coat1, 'BÁN CHẠY', '315 GSM'),
  ];
}

function makeShirt(
  id: string,
  code: string,
  name: string,
  subtitle: string,
  colorway: string,
  cutoutUrl: string,
  price: number,
  tag?: Garment['tag'],
  model1Url?: string,
  model2Url?: string
): Garment {
  const angles: Garment['angles'] = [{ label: 'Chính diện', src: cutoutUrl }];
  if (model1Url) angles.push({ label: 'Trên người mẫu', src: model1Url });
  if (model2Url) angles.push({ label: 'Phối đồ thực tế', src: model2Url });
  angles.push({ label: 'Góc nghiêng 3/4', src: cutoutUrl.replace(/\.png$/, '-side.png') });
  return {
    id,
    code,
    name,
    subtitle,
    category: 'Áo sơ mi',
    price,
    tag,
    drop: 'DROP 01',
    composition: '100% Cotton Oxford / Poplin Chống Nhăn Nhẹ',
    weight: '210 GSM',
    origin: 'Thiết kế tại Sài Gòn',
    colorway,
    sizes: ['S', 'M', 'L', 'XL'],
    fitNote: 'Phom Relaxed suông vai đứng, vạt bầu dễ sơ vin hoặc mặc khoác ngoài.',
    description:
      'Sơ mi cổ bẻ chuẩn phom Á Đông, hàng cúc khảm trai may nẹp đôi chắc chắn và thoáng mát cả ngày dài.',
    fabricNote: 'Sợi dệt Oxford thoáng khí, ít nhăn sau khi giặt máy.',
    rackGroup: 'so-mi',
    gender: 'nam',
    cutout: { cutoutUrl, sideCutoutUrl: cutoutUrl.replace(/\.png$/, '-side.png') },
    angles,
  };
}

function makeTeeOrCrew(
  id: string,
  code: string,
  name: string,
  subtitle: string,
  colorway: string,
  cutoutUrl: string,
  price: number,
  tag?: Garment['tag'],
  model1Url?: string,
  model2Url?: string,
  rackGroup: RackGroup = 'thun-ni',
  weight = '280 GSM'
): Garment {
  const angles: Garment['angles'] = [{ label: 'Chính diện', src: cutoutUrl }];
  if (model1Url) angles.push({ label: 'Trên người mẫu', src: model1Url });
  if (model2Url) angles.push({ label: 'Phối đồ thực tế', src: model2Url });
  const sideUrl = cutoutUrl.replace(/\.png$/, '-side.png');
  angles.push({ label: 'Góc nghiêng 3/4', src: sideUrl });
  const womensModel1 =
    rackGroup === 'ni-cardigan' ? WOMENS_LOOKS.knit2 : WOMENS_LOOKS.teeW1;
  const womensModel2 =
    rackGroup === 'ni-cardigan' ? WOMENS_LOOKS.knit1 : WOMENS_LOOKS.teeW2;
  return {
    id,
    code,
    name,
    subtitle,
    category: 'Áo thun & Nỉ',
    price,
    tag,
    drop: 'DROP 01',
    composition: weight.includes('4') ? '100% Cotton French Terry Cao Cấp' : '100% Compact Cotton 280 GSM',
    weight,
    origin: 'Thiết kế tại Sài Gòn',
    colorway,
    sizes: ['S', 'M', 'L', 'XL'],
    fitNote: 'Phom Boxy rộng vai xuôi tự nhiên, cổ bo dệt dày không bai nhão.',
    description:
      'Bề mặt cotton chải kỹ mịn da, giữ dáng tự nhiên khi mặc đơn hoặc phối nhiều lớp.',
    fabricNote: 'Sợi dệt cao cấp đã xử lý cầm màu và chống xù lông.',
    rackGroup,
    gender: 'unisex',
    cutout: { cutoutUrl, sideCutoutUrl: sideUrl },
    angles,
    womensModelAngles: [
      { label: 'Chính diện', src: cutoutUrl },
      { label: 'Trên người mẫu nữ', src: womensModel1 },
      { label: 'Phối đồ nữ', src: womensModel2 },
      { label: 'Góc nghiêng 3/4', src: sideUrl },
    ],
  };
}

function makeOuterOrHoodie(
  id: string,
  code: string,
  name: string,
  subtitle: string,
  colorway: string,
  cutoutUrl: string,
  price: number,
  rackGroup: 'hoodie' | 'ao-khoac',
  weight: string,
  tag?: Garment['tag'],
  model1Url?: string,
  model2Url?: string
): Garment {
  const angles: Garment['angles'] = [{ label: 'Chính diện', src: cutoutUrl }];
  if (model1Url) angles.push({ label: 'Trên người mẫu', src: model1Url });
  if (model2Url) angles.push({ label: 'Phối đồ thực tế', src: model2Url });
  const sideUrl = cutoutUrl.replace(/\.png$/, '-side.png');
  angles.push({ label: 'Góc nghiêng 3/4', src: sideUrl });
  return {
    id,
    code,
    name,
    subtitle,
    category: 'Áo khoác',
    price,
    tag,
    drop: 'DROP 02',
    composition:
      rackGroup === 'hoodie'
        ? '100% Cotton French Terry Chải Lông'
        : '100% Heavyweight Washed Canvas / Twill',
    weight,
    origin: 'Thiết kế tại Sài Gòn',
    colorway,
    sizes: ['S', 'M', 'L', 'XL'],
    fitNote:
      rackGroup === 'hoodie'
        ? 'Cầu vai xuôi rộng rãi, mũ 2 lớp đứng phom không xẹp.'
        : 'Phom hộp đứng vai gọn gàng, dễ khoác ngoài áo thun hoặc sơ mi.',
    description:
      'Hoàn thiện kỹ từng đường may chặn, khóa kéo kim loại đầm tay và bền màu sau nhiều lần giặt.',
    fabricNote: 'Chất liệu dày dặn xử lý co rút chuẩn studio.',
    rackGroup,
    gender: rackGroup === 'hoodie' ? 'unisex' : 'nam',
    cutout: { cutoutUrl, sideCutoutUrl: sideUrl },
    angles,
    womensModelAngles:
      rackGroup === 'hoodie'
        ? [
            { label: 'Chính diện', src: cutoutUrl },
            { label: 'Trên người mẫu nữ', src: WOMENS_LOOKS.hoodieW1 },
            { label: 'Phối đồ nữ', src: WOMENS_LOOKS.hoodieW2 },
            { label: 'Góc nghiêng 3/4', src: sideUrl },
          ]
        : undefined,
  };
}

function makeLongPant(
  id: string,
  code: string,
  name: string,
  subtitle: string,
  colorway: string,
  cutoutUrl: string,
  price: number,
  tag?: Garment['tag'],
  model1Url?: string,
  model2Url?: string,
  rackGroup: RackGroup = 'quan-dai'
): Garment {
  const angles: Garment['angles'] = [{ label: 'Chính diện', src: cutoutUrl }];
  if (model1Url) angles.push({ label: 'Trên người mẫu', src: model1Url });
  if (model2Url) angles.push({ label: 'Phối đồ thực tế', src: model2Url });
  const sideUrl = cutoutUrl.includes('-front.png')
    ? cutoutUrl.replace(/-front\.png$/, '-side.png')
    : cutoutUrl.replace(/\.png$/, '-side.png');
  angles.push({ label: 'Góc nghiêng 3/4', src: sideUrl });
  return {
    id,
    code,
    name,
    subtitle,
    category: 'Quần dài & Short',
    price,
    tag,
    drop: 'DROP 02',
    composition: '98% Cotton Twill / Denim · 2% Elastane',
    weight: '390 GSM',
    origin: 'Thiết kế tại Sài Gòn',
    colorway,
    sizes: ['28', '29', '30', '31', '32', '34'],
    fitNote: 'Cạp trung thoải mái vòng eo, ống đứng rộng che khuyết điểm chân tốt.',
    description:
      'Quần dài may chuẩn phom dáng người Việt, giữ ly quần sắc nét và thoáng nhẹ khi di chuyển.',
    fabricNote: 'Vải Kaki/Denim dệt chéo dày dặn, co giãn nhẹ 2%.',
    rackGroup,
    gender: 'nam',
    cutout: { cutoutUrl, sideCutoutUrl: sideUrl },
    angles,
  };
}

function makeShort(
  id: string,
  code: string,
  name: string,
  subtitle: string,
  colorway: string,
  cutoutUrl: string,
  price: number,
  tag?: Garment['tag'],
  model1Url?: string,
  model2Url?: string
): Garment {
  const angles: Garment['angles'] = [{ label: 'Chính diện', src: cutoutUrl }];
  if (model1Url) angles.push({ label: 'Trên người mẫu', src: model1Url });
  if (model2Url) angles.push({ label: 'Phối đồ thực tế', src: model2Url });
  const sideUrl = cutoutUrl.replace(/\.png$/, '-side.png');
  angles.push({ label: 'Góc nghiêng 3/4', src: sideUrl });
  return {
    id,
    code,
    name,
    subtitle,
    category: 'Quần dài & Short',
    price,
    tag,
    drop: 'DROP 01',
    composition: '100% Cotton Kaki / Denim Wash Mềm',
    weight: '320 GSM',
    origin: 'Thiết kế tại Sài Gòn',
    colorway,
    sizes: ['28', '30', '32', '34'],
    fitNote: 'Chiều dài trên gối 3cm tôn tỷ lệ chân, cạp vừa thoải mái đứng ngồi.',
    description:
      'Quần short dáng boxy dễ phối cùng áo thun 280G, áo sơ mi khoác ngoài hoặc giày thể thao.',
    fabricNote: 'Thoáng mát, đứng phom đùi và túi sâu đựng vừa điện thoại.',
    rackGroup: 'quan-short',
    gender: 'nam',
    cutout: { cutoutUrl, sideCutoutUrl: sideUrl },
    angles,
  };
}

export const EXPANSION_GARMENTS: Garment[] = [
  // ======================== KỆ 1 · ÁO SƠ MI (12 MẪU) ========================
  {
    ...makeShirt(
      'shirt-oxford-white',
      'SM-01',
      'Áo Sơ Mi Oxford Trắng Tinh',
      'Cổ bẻ cài cúc · Vải Oxford dày dặn',
      'Trắng Tinh',
      '/cutouts/shirt-white.png',
      890000,
      'BÁN CHẠY',
      '/models/m_4295983.jpg',
      '/models/m_17251204.jpg'
    ),
    colorVariants: [
      { name: 'Trắng Tinh', hex: '#F3F3F1', cutoutUrl: '/cutouts/shirt-white.png', sideCutoutUrl: '/cutouts/shirt-white-side.png' },
      { name: 'Xanh Baby', hex: '#B6CEE4', cutoutUrl: '/cutouts/shirt-blue.png', sideCutoutUrl: '/cutouts/shirt-blue-side.png' },
      { name: 'Be Cát', hex: '#D6CBB8', cutoutUrl: '/cutouts/shirt-beige.png', sideCutoutUrl: '/cutouts/shirt-beige-side.png' },
      { name: 'Đen Tuyền', hex: '#18191C', cutoutUrl: '/cutouts/shirt-black.png', sideCutoutUrl: '/cutouts/shirt-black-side.png' },
    ],
  },
  makeShirt('shirt-oxford-blue', 'SM-02', 'Áo Sơ Mi Oxford Xanh Baby', 'Dệt Oxford 210G · Tôn da sáng sạch', 'Xanh Baby Blue', '/cutouts/shirt-blue.png', 890000, 'MỚI VỀ', '/models/m_17315607.jpg', '/models/m_2379004.jpg'),
  makeShirt('shirt-linen-beige', 'SM-03', 'Áo Sơ Mi Linen Be Cát', 'Linen pha Cotton thoáng mát', 'Be Cát', '/cutouts/shirt-beige.png', 950000, 'BÁN CHẠY', '/models/m_17251204.jpg', '/models/m_4295983.jpg'),
  makeShirt('shirt-twill-olive', 'SM-04', 'Áo Sơ Mi Twill Rêu Olive', 'Phom Overshirt mặc kép nhiều lớp', 'Rêu Olive', '/cutouts/shirt-olive.png', 950000, undefined, '/models/m_20574052.jpg', '/models/m_33261971.jpg'),
  makeShirt('shirt-poplin-navy', 'SM-05', 'Áo Sơ Mi Poplin Xanh Navy', 'Cổ đứng sắc nét · Ít nhăn', 'Xanh Navy', '/cutouts/shirt-navy.png', 920000, undefined, '/models/m_17315607.jpg', '/models/m_10618446.jpg'),
  makeShirt('shirt-linen-brown', 'SM-06', 'Áo Sơ Mi Linen Nâu Café', 'Sắc nâu đất trầm thanh lịch', 'Nâu Café', '/cutouts/shirt-brown.png', 950000, undefined, '/models/m_4295983.jpg', '/models/m_20574052.jpg'),
  makeShirt('shirt-dui-gray', 'SM-07', 'Áo Sơ Mi Đũi Xám Khói', 'Nhẹ thoáng mùa hè nhiệt đới', 'Xám Khói', '/cutouts/shirt-gray.png', 920000, undefined, '/models/m_17251204.jpg', '/models/m_17315607.jpg'),
  makeShirt('shirt-poplin-black', 'SM-08', 'Áo Sơ Mi Poplin Đen Tuyền', 'Dễ phối quần tây & jeans bạc', 'Đen Tuyền', '/cutouts/shirt-black.png', 920000, 'BÁN CHẠY', '/models/m_10618446.jpg', '/models/m_33261971.jpg'),
  makeShirt('shirt-linen-ivory-mandarin', 'SM-09', 'Áo Sơ Mi Cổ Tàu Linen Trắng Sứ', 'Cổ trụ tinh gọn mặc đi biển & cà phê', 'Trắng Sứ', '/cutouts/shirt-white.png', 940000, 'MỚI VỀ', '/models/m_17251204.jpg', '/models/m_4295983.jpg'),
  makeShirt('shirt-chambray-sky', 'SM-10', 'Áo Sơ Mi Chambray Xanh Da Trời', 'Sợi dệt wash nhẹ trẻ trung', 'Xanh Da Trời', '/cutouts/shirt-blue.png', 960000, undefined, '/models/m_2379004.jpg', '/models/m_17315607.jpg'),
  makeShirt('shirt-safari-sand', 'SM-11', 'Áo Sơ Mi Túi Hộp Safari Be Cát', '2 túi ngực rộng · Khoác ngoài áo thun', 'Be Cát Nhạt', '/cutouts/shirt-beige.png', 990000, 'GIỚI HẠN', '/models/m_4295983.jpg', '/models/m_20574052.jpg'),
  makeShirt('shirt-poplin-midnight', 'SM-12', 'Áo Sơ Mi Poplin Xanh Đêm', 'Bề mặt láng mịn chống nhăn tối đa', 'Xanh Đêm', '/cutouts/shirt-navy.png', 930000, undefined, '/models/m_10618446.jpg', '/models/m_17315607.jpg'),

  // ======================== KỆ 2 · ÁO THUN & POLO (11 MẪU + boxy-heavy-tee = 12) ========================
  makeTeeOrCrew('tee-white-heavy', 'TH-02', 'Áo Thun Boxy Trắng Kem 280G', 'Cotton không lộ · Cổ tròn bo dày', 'Trắng Kem', '/cutouts/tee-white.png', 750000, 'BÁN CHẠY', '/models/m_6311251.jpg', '/models/m_6311652.jpg'),
  makeTeeOrCrew('tee-olive-heavy', 'TH-03', 'Áo Thun Boxy Rêu Olive 280G', 'Wash nhẹ giữ màu trầm bền', 'Rêu Olive', '/cutouts/tee-olive.png', 780000, undefined, '/models/m_13400104.jpg', '/models/m_20574052.jpg'),
  makeTeeOrCrew('tee-gray-heavy', 'TH-04', 'Áo Thun Boxy Xám Tiêu 280G', 'Phom vai xuôi che khuyết điểm', 'Xám Tiêu', '/cutouts/tee-gray.png', 750000, 'MỚI VỀ', '/models/m_33065361.jpg', '/models/m_9775889.jpg'),
  makeTeeOrCrew('tee-navy-heavy', 'TH-05', 'Áo Thun Boxy Xanh Navy 280G', 'Vải 2 chiều thấm hút mồ hôi', 'Xanh Navy', '/cutouts/tee-navy.png', 780000, undefined, '/models/m_2379004.jpg', '/models/m_17315607.jpg'),
  makeTeeOrCrew('tee-brown-heavy', 'TH-06', 'Áo Thun Boxy Nâu Café 280G', 'Tông nâu ấm phối kaki cực hợp', 'Nâu Café', '/cutouts/tee-brown.png', 780000, undefined, '/models/m_11740468.jpg', '/models/m_33065361.jpg'),
  makeTeeOrCrew('tee-charcoal-wash', 'TH-07', 'Áo Thun Acid Wash Đen Than', 'Xử lý wash cổ điển · Đứng vai', 'Đen Than Wash', '/cutouts/tee-black.png', 820000, 'BÁN CHẠY', '/models/m_11740468.jpg', '/models/m_17251204.jpg'),
  makeTeeOrCrew('tee-ivory-pocket', 'TH-08', 'Áo Thun Có Túi Ngực Trắng Sữa', 'Túi ngực may nổi · Cotton 280G', 'Trắng Sữa', '/cutouts/tee-white.png', 790000, 'MỚI VỀ', '/models/m_6311251.jpg', '/models/m_9266466.jpg'),
  makeTeeOrCrew('tee-sage-relaxed', 'TH-09', 'Áo Thun Cổ Cao Rêu Nhạt 300G', 'Cổ ôm 3cm · Phom rộng giấu dáng', 'Rêu Xô Thơm', '/cutouts/tee-olive.png', 810000, undefined, '/models/m_13400104.jpg', '/models/m_20574052.jpg', 'thun-ni', '300 GSM'),
  makeTeeOrCrew('tee-slate-blue', 'TH-10', 'Áo Thun Compact Xanh Chàm', 'Bề mặt láng mát cho mùa hè', 'Xanh Chàm', '/cutouts/tee-navy.png', 760000, undefined, '/models/m_2379004.jpg', '/models/m_17315607.jpg'),
  makeTeeOrCrew('tee-espresso-boxy', 'TH-11', 'Áo Thun Nâu Đất Heavy 300G', 'Độ dày 300G không xẹp vai', 'Nâu Đất', '/cutouts/tee-brown.png', 820000, 'GIỚI HẠN', '/models/m_11740468.jpg', '/models/m_33065361.jpg', 'thun-ni', '300 GSM'),
  makeTeeOrCrew('tee-ash-raglan', 'TH-12', 'Áo Thun Xám Tro Raglan 280G', 'Đường rã tay thoải mái vận động', 'Xám Tro', '/cutouts/tee-gray.png', 770000, undefined, '/models/m_33065361.jpg', '/models/m_9775889.jpg'),

  // ======================== KỆ 4 · ÁO NỈ SWEATSHIRT CỔ TRÒN (9 MẪU + 3 base = 12) ========================
  makeTeeOrCrew('crew-obsidian-black', 'NC-04', 'Sweatshirt Cổ Tròn Đen Tuyền', 'Nỉ French Terry 430G đứng dáng', 'Đen Tuyền', '/cutouts/crew-black.png', 1450000, 'BÁN CHẠY', '/cutouts/model-04.png', '/models/m_11740468.jpg', 'ni-cardigan', '430 GSM'),
  makeTeeOrCrew('crew-gray-stone', 'NC-05', 'Sweatshirt Nỉ Bông Ghi Đá 430G', 'Logo ngực thêu tiệp màu tối giản', 'Ghi Đá', '/cutouts/garment-10.png', 1480000, 'MỚI VỀ', '/models/look-crew-gray.png', '/cutouts/model-02.png', 'ni-cardigan', '430 GSM'),
  makeTeeOrCrew('crew-olive-essential', 'NC-06', 'Sweatshirt Rêu Olive Thêu Chìm', 'Nỉ 440G giữ phom chuẩn boxy', 'Rêu Olive', '/cutouts/crew-olive.png', 1490000, undefined, '/models/look-crew-olive.png', '/models/look-chino-olive.png', 'ni-cardigan', '440 GSM'),
  makeTeeOrCrew('crew-brown-mocha', 'NC-07', 'Sweatshirt Nâu Mocha 430G', 'Gam nâu đất dễ phối quần sáng màu', 'Nâu Mocha', '/cutouts/crew-brown.png', 1460000, undefined, '/cutouts/model-02.png', '/models/look-chino-beige.png', 'ni-cardigan', '430 GSM'),
  makeTeeOrCrew('crew-obsidian-minimal', 'NC-08', 'Sweatshirt Đen Cổ Gân Dệt Kép', 'Phom boxy đứng vai không bai dão', 'Đen Tuyền', '/cutouts/crew-black.png', 1490000, 'BÁN CHẠY', '/models/m_11740468.jpg', '/cutouts/model-04.png', 'ni-cardigan', '440 GSM'),
  makeTeeOrCrew('crew-sage-clean', 'NC-09', 'Sweatshirt Nỉ Xanh Rêu Sáng 430G', 'Mặc đẹp cho cả Nam & Nữ mọi mùa', 'Xanh Rêu', '/cutouts/crew-olive.png', 1470000, 'MỚI VỀ', '/models/look-crew-olive.png', '/cutouts/model-01.png', 'ni-cardigan', '430 GSM'),
  makeTeeOrCrew('crew-oatmeal-drop', 'NC-10', 'Sweatshirt Kem Cát Drop 02', 'Bản phối kem yến mạch nhẹ nhàng', 'Kem Cát', '/cutouts/garment-02.png', 1450000, undefined, '/cutouts/model-02.png', '/models/look-chino-cream.png', 'ni-cardigan', '430 GSM'),
  makeTeeOrCrew('crew-forest-archive', 'NC-11', 'Sweatshirt Xanh Lá Cổ Vịt 460G', 'Nỉ nặng tay thêu chữ Saigon nổi', 'Xanh Lá Đậm', '/cutouts/garment-04.png', 1680000, 'BÁN CHẠY', '/cutouts/model-01.png', '/models/look-chino-olive.png', 'ni-cardigan', '460 GSM'),
  makeTeeOrCrew('crew-espresso-heavy', 'NC-12', 'Sweatshirt Nâu Espresso 450G', 'Nỉ chải bông mịn không xù mặt ngoài', 'Nâu Espresso', '/cutouts/crew-brown.png', 1520000, undefined, '/models/m_11740468.jpg', '/models/look-chino-beige.png', 'ni-cardigan', '450 GSM'),

  // ======================== KỆ 4 · HOODIE NỈ BÔNG 480G (10 MẪU + 2 base = 12) ========================
  makeOuterOrHoodie('hoodie-olive-480g', 'HD-03', 'Hoodie Nỉ Bông Rêu Olive 480G', 'Mũ 2 lớp đứng phom · Không rút dây', 'Rêu Olive', '/cutouts/hoodie-olive.png', 1890000, 'hoodie', '480 GSM', 'MỚI VỀ', '/models/look-hoodie-olive.png', '/cutouts/model-05.png'),
  makeOuterOrHoodie('hoodie-burgundy-480g', 'HD-04', 'Hoodie Nỉ Bông Đỏ Cherry 480G', 'Tông đỏ rượu nổi bật mùa lễ hội', 'Đỏ Cherry', '/cutouts/hoodie-burgundy.png', 1890000, 'hoodie', '480 GSM', 'GIỚI HẠN', '/models/look-hoodie-burgundy.png', '/models/look-hoodie-cream.png'),
  makeOuterOrHoodie('hoodie-cream-sand', 'HD-05', 'Hoodie Nỉ Bông Kem Yến Mạch 480G', 'Sắc kem sáng sạch · Dáng boxy rộng', 'Kem Yến Mạch', '/cutouts/hoodie-cream.png', 1850000, 'hoodie', '480 GSM', 'BÁN CHẠY', '/models/look-hoodie-cream.png', '/cutouts/model-02.png'),
  makeOuterOrHoodie('hoodie-charcoal-wash', 'HD-06', 'Hoodie Wash Xám Chì 480G', 'Xử lý pigment wash mềm cổ điển', 'Xám Chì Wash', '/cutouts/hoodie-charcoal.png', 1920000, 'hoodie', '480 GSM', 'MỚI VỀ', '/models/look-hoodie-charcoal.png', '/cutouts/model-03.png'),
  makeOuterOrHoodie('hoodie-navy-essential', 'HD-07', 'Hoodie Nỉ Trơn Xanh Navy 480G', 'Trơn tối giản không họa tiết', 'Xanh Navy', '/cutouts/garment-08.png', 1850000, 'hoodie', '480 GSM', undefined, '/models/look-hoodie-navy.png', '/cutouts/model-03.png'),
  makeOuterOrHoodie('hoodie-boxy-heavy-black', 'HD-08', 'Hoodie Studio Đen Cực Đại 500G', 'Vải 500G cực dày cho trời lạnh sâu', 'Đen Tuyền', '/cutouts/garment-01.png', 1990000, 'hoodie', '500 GSM', 'GIỚI HẠN', '/cutouts/model-03.png', '/cutouts/model-05.png'),
  makeOuterOrHoodie('hoodie-moss-480g', 'HD-09', 'Hoodie Dáng Ngắn Xanh Rêu Lính', 'Cắt gấu bo cao tôn tỷ lệ chân', 'Rêu Lính', '/cutouts/hoodie-olive.png', 1890000, 'hoodie', '480 GSM', undefined, '/models/look-hoodie-olive.png', '/models/look-chino-olive.png'),
  makeOuterOrHoodie('hoodie-wine-zip', 'HD-10', 'Hoodie Chui Đầu Đỏ Rượu Đậm', 'Bo tay dệt đôi · Túi bụng sâu', 'Đỏ Đô', '/cutouts/hoodie-burgundy.png', 1920000, 'hoodie', '480 GSM', undefined, '/models/look-hoodie-burgundy.png', '/cutouts/model-05.png'),
  makeOuterOrHoodie('hoodie-ash-fleece', 'HD-11', 'Hoodie Kem Sáng Lót Bông Mịn', 'Chân cua chải mịn giữ ấm nhẹ', 'Kem Sữa', '/cutouts/hoodie-cream.png', 1850000, 'hoodie', '460 GSM', undefined, '/models/look-hoodie-cream.png', '/models/look-denim-ice.png'),
  makeOuterOrHoodie('hoodie-onyx-minimal', 'HD-12', 'Hoodie Xám Than Mũ Rộng 480G', 'Mũ 2 lớp may giấu đường chỉ', 'Xám Than', '/cutouts/hoodie-charcoal.png', 1890000, 'hoodie', '480 GSM', 'BÁN CHẠY', '/models/look-hoodie-charcoal.png', '/models/look-trouser-gray.png'),

  // ======================== KỆ 5 · ÁO KHOÁC WORKWEAR & TRENCH (9 MẪU + 3 base = 12) ========================
  makeOuterOrHoodie('jacket-black-canvas-zip', 'AK-04', 'Áo Khoác Workwear Đen Tuyền Khóa Kéo', 'Canvas 450G đứng phom · Cổ bẻ cổ điển', 'Đen Tuyền', '/cutouts/garment-03.png', 2790000, 'ao-khoac', '450 GSM', 'BÁN CHẠY', '/cutouts/model-04.png', '/models/m_10618446.jpg'),
  makeOuterOrHoodie('jacket-olive-field-coat', 'AK-05', 'Áo Khoác Field Coat Xanh Rêu Đậm', 'Vải Twill kháng gió · Khóa đồng 2 chiều', 'Xanh Rêu', '/cutouts/jacket-olive.png', 2720000, 'ao-khoac', '440 GSM', undefined, '/models/look-chino-olive.png', '/cutouts/model-05.png'),
  makeOuterOrHoodie('jacket-olive-utility', 'AK-06', 'Áo Khoác Kaki Utility Rêu Olive', '4 túi hộp trước · Cúc đồng cổ điển', 'Rêu Olive', '/cutouts/jacket-olive.png', 2690000, 'ao-khoac', '440 GSM', 'MỚI VỀ', '/models/m_13400104.jpg', '/cutouts/model-05.png'),
  makeOuterOrHoodie('jacket-sand-safari', 'AK-07', 'Áo Khoác Canvas Be Cát Khóa Kéo', 'Vải canvas thô wash mềm · Phom boxy', 'Be Cát', '/cutouts/garment-05.png', 2750000, 'ao-khoac', '440 GSM', 'BÁN CHẠY', '/models/look-chino-beige.png', '/models/m_17251204.jpg'),
  makeOuterOrHoodie('jacket-slate-chore', 'AK-08', 'Áo Khoác Workwear Xám Xi Măng', 'Khóa kéo 2 chiều thép YKK đầm tay', 'Xám Xi Măng', '/cutouts/garment-07.png', 2650000, 'ao-khoac', '440 GSM', undefined, '/models/look-trouser-gray.png', '/cutouts/model-04.png'),
  makeOuterOrHoodie('jacket-black-harrington', 'AK-09', 'Áo Khoác Cổ Bẻ Obsidian Đen', 'Chống gió nhẹ · Lớp lót lụa thoáng', 'Đen Obsidian', '/cutouts/garment-03.png', 2890000, 'ao-khoac', '450 GSM', 'BÁN CHẠY', '/cutouts/model-04.png', '/models/m_10618446.jpg'),
  makeOuterOrHoodie('jacket-moss-coach', 'AK-10', 'Áo Khoác Dáng Ngắn Rêu Đá', 'Bo gấu nhẹ dễ phối quần túi hộp', 'Rêu Đá', '/cutouts/jacket-olive.png', 2590000, 'ao-khoac', '410 GSM', undefined, '/models/look-chino-olive.png', '/models/m_20574052.jpg'),
  makeOuterOrHoodie('jacket-charcoal-zip', 'AK-11', 'Áo Khoác Khóa Kép Ghi Xám', 'Cắt rã vai xuôi mặc chồng hoodie cực đẹp', 'Ghi Xám', '/cutouts/garment-07.png', 2720000, 'ao-khoac', '430 GSM', 'MỚI VỀ', '/models/look-hoodie-charcoal.png', '/models/m_17315607.jpg'),
  makeOuterOrHoodie('jacket-oatmeal-chore', 'AK-12', 'Áo Khoác Sơ Mi Dày Kem Đá', 'Chất canvas 400G mặc như overshirt', 'Kem Đá', '/cutouts/garment-05.png', 2490000, 'ao-khoac', '400 GSM', undefined, '/models/look-chino-cream.png', '/models/m_4295983.jpg'),

  // ======================== KỆ 6 · QUẦN DÀI KAKI & QUẦN TÂY (9 MẪU + 3 base = 12) ========================
  makeLongPant('trouser-gray-pleated', 'QK-04', 'Quần Tây Xếp Ly Xám Tro', 'Ống suông rủ đứng ly · Thanh lịch', 'Xám Tro', '/cutouts/pant-05-gray.png', 1490000, 'MỚI VỀ', '/models/look-trouser-gray.png', '/models/m_17315607.jpg', 'quan-dai'),
  makeLongPant('chino-olive-wide', 'QK-05', 'Quần Kaki Xếp Ly Rêu Olive', 'Cotton Twill dày dặn · Dáng Relaxed', 'Rêu Olive', '/cutouts/pant-06-olive.png', 1390000, undefined, '/models/look-chino-olive.png', '/cutouts/model-01.png', 'quan-dai'),
  makeLongPant('chino-cream-wide', 'QK-06', 'Quần Kaki Trắng Kem Ống Suông', 'Sáng thanh lịch · Không lộ lót', 'Trắng Kem', '/cutouts/pant-07-cream.png', 1390000, 'BÁN CHẠY', '/models/look-chino-cream.png', '/models/m_20574052.jpg', 'quan-dai'),
  makeLongPant('chino-beige-pleated', 'QK-07', 'Quần Kaki Be Sáng Xếp Ly Kép', 'Cạp cao vừa che vòng bụng hiệu quả', 'Be Sáng', '/cutouts/pant-01-beige.png', 1420000, undefined, '/models/look-chino-beige.png', '/models/m_4295983.jpg', 'quan-dai'),
  makeLongPant('trouser-obsidian-wide', 'QK-08', 'Quần Tây Ống Rộng Đen Tuyền', 'Vải Tuytsi Hàn Quốc chống nhăn nhàu', 'Đen Tuyền', '/cutouts/pant-01-black.png', 1550000, 'BÁN CHẠY', '/cutouts/model-04.png', '/models/m_10618446.jpg', 'quan-dai'),
  makeLongPant('chino-camel-straight', 'QK-09', 'Quần Kaki Nâu Lạc Đà Dáng Suông', 'Twill 380G giữ ly thẳng cả ngày', 'Nâu Lạc Đà', '/cutouts/pant-01-front.png', 1450000, undefined, '/cutouts/model-01.png', '/models/look-chino-beige.png', 'quan-dai'),
  makeLongPant('trouser-slate-office', 'QK-10', 'Quần Tây Công Sở Xám Bạc', 'Cạp cài ẩn tinh gọn tối đa', 'Xám Bạc', '/cutouts/pant-05-gray.png', 1520000, undefined, '/models/look-trouser-gray.png', '/models/m_17315607.jpg', 'quan-dai'),
  makeLongPant('chino-moss-twill', 'QK-11', 'Quần Kaki Túi Chéo Rêu Đất', 'Vải mềm thoáng nhẹ mặc đi làm cả tuần', 'Rêu Đất', '/cutouts/pant-06-olive.png', 1410000, 'MỚI VỀ', '/models/look-chino-olive.png', '/cutouts/model-01.png', 'quan-dai'),
  makeLongPant('chino-ecru-straight', 'QK-12', 'Quần Kaki Kem Ngà Cổ Điển', 'Dễ phối cùng sơ mi & cardigan tối màu', 'Kem Ngà', '/cutouts/pant-07-cream.png', 1420000, undefined, '/models/look-chino-cream.png', '/models/m_4295983.jpg', 'quan-dai'),

  // ======================== KỆ 7 · QUẦN JEANS & TÚI HỘP CARGO (9 MẪU + 3 base = 12) ========================
  makeLongPant('denim-black-wax', 'JC-04', 'Quần Jeans Ống Đứng Đen Wax', 'Denim 13.5oz bền phom cổ điển', 'Đen Wax', '/cutouts/pant-08-denim-black.png', 1590000, 'BÁN CHẠY', '/models/look-denim-black.png', '/models/m_11158639.jpg', 'jeans-cargo'),
  makeLongPant('cargo-olive', 'JC-05', 'Quần Parachute Cargo Rêu Olive', 'Ripstop wash mềm · Túi hộp thực dụng', 'Rêu Olive', '/cutouts/pant-03-olive.png', 1650000, 'MỚI VỀ', '/cutouts/model-05.png', '/cutouts/model-03.png', 'jeans-cargo'),
  makeLongPant('denim-ice-baggy-v2', 'JC-06', 'Quần Jeans Baggy Xanh Băng Wash', 'Rộng rãi phần đùi · Tôn dáng Sneaker', 'Xanh Băng', '/cutouts/pant-02-front.png', 1580000, 'BÁN CHẠY', '/models/look-denim-ice.png', '/cutouts/model-02.png', 'jeans-cargo'),
  makeLongPant('denim-indigo-selvedge', 'JC-07', 'Quần Jeans Chàm Đậm 14oz', 'Sợi denim dày bền màu ít phai', 'Xanh Chàm Đậm', '/cutouts/pant-02-indigo.png', 1680000, undefined, '/models/look-denim-indigo.png', '/models/m_17315607.jpg', 'jeans-cargo'),
  makeLongPant('cargo-charcoal-ripstop', 'JC-08', 'Quần Cargo Dù Đen Chì Túi Hộp', 'Dây rút gấu điều chỉnh 2 phom suông/bo', 'Đen Chì', '/cutouts/pant-03-front.png', 1650000, undefined, '/cutouts/model-03.png', '/cutouts/model-05.png', 'jeans-cargo'),
  makeLongPant('denim-charcoal-wide', 'JC-09', 'Quần Jeans Ống Rộng Xám Đen', 'Mài nhẹ đùi trước · Đường chỉ nổi', 'Xám Đen', '/cutouts/pant-08-denim-black.png', 1590000, 'MỚI VỀ', '/models/look-denim-black.png', '/models/m_11740468.jpg', 'jeans-cargo'),
  makeLongPant('cargo-moss-parachute', 'JC-10', 'Quần Túi Hộp Xếp Ly Xanh Rêu', 'Đầu gối xếp ly 3D dễ co duỗi', 'Xanh Rêu', '/cutouts/pant-03-olive.png', 1690000, 'GIỚI HẠN', '/cutouts/model-05.png', '/models/look-hoodie-olive.png', 'jeans-cargo'),
  makeLongPant('denim-sky-carpenter', 'JC-11', 'Quần Jeans Thợ Mộc Xanh Nhạt', 'Có quai búa & túi phụ bên hông đùi', 'Xanh Nhạt', '/cutouts/pant-02-front.png', 1620000, undefined, '/models/look-denim-ice.png', '/cutouts/model-02.png', 'jeans-cargo'),
  makeLongPant('denim-navy-straight', 'JC-12', 'Quần Jeans Suông Xanh Navy Nguyên Bản', 'Phù hợp phối cùng áo sơ mi hoặc polo', 'Xanh Navy', '/cutouts/pant-02-indigo.png', 1590000, undefined, '/models/look-denim-indigo.png', '/models/look-hoodie-navy.png', 'jeans-cargo'),

  // ======================== KỆ 8 · QUẦN ĐÙI SHORT (11 MẪU + short-kaki-boxy = 12) ========================
  makeShort('short-chino-black', 'QS-02', 'Quần Short Kaki Đen Tuyền', 'Dài ngang gối gọn dáng · Dễ phối nhất', 'Đen Tuyền', '/cutouts/short-01-black.png', 890000, 'BÁN CHẠY', '/models/m_9266466.jpg', '/models/m_33065361.jpg'),
  makeShort('short-chino-olive', 'QS-03', 'Quần Short Kaki Rêu Olive', 'Xếp ly nhẹ phía trước · Đứng phom', 'Rêu Olive', '/cutouts/short-02-olive.png', 890000, undefined, '/models/m_33065361.jpg', '/models/m_8869287.jpg'),
  makeShort('short-chino-brown', 'QS-04', 'Quần Short Kaki Nâu Café', 'Phối áo thun trắng hoặc sơ mi kem cực hợp', 'Nâu Café', '/cutouts/short-03-brown.png', 890000, undefined, '/models/m_8869287.jpg', '/models/m_33065361.jpg'),
  makeShort('short-denim-wash', 'QS-05', 'Quần Short Jeans Wash Xanh', 'Denim 12.5oz wash bạc bụi bặm', 'Xanh Bạc Wash', '/cutouts/short-04-denim.png', 950000, 'MỚI VỀ', '/models/m_9266466.jpg', '/models/m_8869287.jpg'),
  makeShort('short-fleece-gray', 'QS-06', 'Quần Short Nỉ Cotton Xám Tiêu', 'Lưng dây rút co giãn mặc hằng ngày', 'Xám Tiêu', '/cutouts/short-06-gray.png', 750000, undefined, '/models/m_33065361.jpg', '/models/m_9266466.jpg'),
  makeShort('short-chino-navy', 'QS-07', 'Quần Short Kaki Xanh Navy', 'Gọn gàng dạo phố, đi biển & cà phê', 'Xanh Navy', '/cutouts/short-07-navy.png', 890000, undefined, '/models/m_9266466.jpg', '/models/m_8869287.jpg'),
  makeShort('short-fleece-charcoal', 'QS-08', 'Quần Short Nỉ Xám Than 380G', 'Nỉ chân cua thoáng · Dây rút đầu kim loại', 'Xám Than', '/cutouts/short-05-charcoal.png', 790000, 'BÁN CHẠY', '/models/m_33065361.jpg', '/models/m_9266466.jpg'),
  makeShort('short-chino-beige-pleat', 'QS-09', 'Quần Short Kaki Kem Be Xếp Ly', 'Gấu gập thanh lịch mặc cùng sơ mi linen', 'Kem Be', '/cutouts/short-01-beige.png', 920000, 'MỚI VỀ', '/models/m_8869287.jpg', '/models/m_9266466.jpg'),
  makeShort('short-kaki-relaxed-black', 'QS-10', 'Quần Short Đen Túi Sâu Lưng Chun', 'Co giãn nửa lưng sau · Thoải mái khi lái xe', 'Đen Chì', '/cutouts/short-01-black.png', 860000, undefined, '/models/m_9266466.jpg', '/models/m_33065361.jpg'),
  makeShort('short-cargo-olive', 'QS-11', 'Quần Short Túi Hộp Rêu Olive', '2 túi hộp hông · Dây đai điều chỉnh eo', 'Rêu Olive', '/cutouts/short-02-olive.png', 960000, 'GIỚI HẠN', '/models/m_33065361.jpg', '/models/m_8869287.jpg'),
  makeShort('short-denim-indigo', 'QS-12', 'Quần Short Jeans Chàm Ống Rộng', 'Chiều dài ngang gối phong cách đường phố', 'Xanh Chàm', '/cutouts/short-04-denim.png', 950000, undefined, '/models/m_9266466.jpg', '/models/m_8869287.jpg'),

  // ======================== KỆ NỮ 02 · SƠ MI & ÁO KIỂU NỮ CHIẾT EO (12 MẪU) ========================
  ...makeWomensShirtRack(),
  // ======================== KỆ NỮ 07 · CARDIGAN LEN NỮ (11 MẪU + espresso-knit-cardigan = 12) ========================
  ...makeWomensKnitCoatRack(),
  // ======================== KỆ NỮ 08 · ĐẦM & VÁY LIỀN DÁNG DÀI NỮ (10 MẪU + 2 base = 12) ========================
  ...makeWomensDressRack(),
  // ======================== KỆ NỮ 09 · CHÂN VÁY CHỮ A MIDI NỮ (12 MẪU) ========================
  ...makeWomensSkirtRack(),
  // ======================== KỆ NỮ 10 · QUẦN DÀI NỮ CẠP CAO & PALAZZO (12 MẪU) ========================
  ...makeWomensPalazzoRack(),
];
