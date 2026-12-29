import { NHOM_THIET_BI_CNTT } from '@qltsbv/types';

export type MyDncIconId =
  | 'ban-go-ngan'
  | 'ban-go-dai'
  | 'ban-kham-benh'
  | 'bo-chia-hdmi'
  | 'bo-han-chi'
  | 'bo-dung-cu-sua-chua'
  | 'bua-cao-su'
  | 'bua-sung-de'
  | 'dien-thoai-ban'
  | 'ghe-bo'
  | 'ghe-truong-khoa'
  | 'ghe-xoay-ni'
  | 'may-chu-rack'
  | 'may-tinh-bang'
  | 'ke-sat-5-tang'
  | 'may-do-cap'
  | 'may-hut-am'
  | 'may-in-ma-vach'
  | 'may-in-van-phong'
  | 'may-in-mau'
  | 'kiosk-thong-tin'
  | 'may-quet-ma-vach'
  | 'may-scan'
  | 'may-tinh'
  | 'thang-nhom'
  | 'laptop'
  | 'man-hinh'
  | 'may-lien-man-hinh'
  | 'thung-may'
  | 'mini-pc'
  | 'ban-phim'
  | 'chuot-may-tinh'
  | 'webcam'
  | 'tai-nghe-co-mic'
  | 'dien-thoai-di-dong'
  | 'usb-luu-tru'
  | 'o-cung-hdd'
  | 'o-ssd'
  | 'ssd-m-2'
  | 'bo-nho-ram'
  | 'vi-xu-ly'
  | 'bo-mach-chu'
  | 'card-do-hoa'
  | 'quat-tan-nhiet'
  | 'nguon-may-tinh'
  | 'o-dia-quang'
  | 'the-nho'
  | 'de-ket-noi'
  | 'sac-laptop'
  | 'but-cam-ung'
  | 'thiet-bi-mang'
  | 'switch-mang'
  | 'router-wi-fi'
  | 'diem-truy-cap'
  | 'wi-fi'
  | 'modem-quang'
  | 'tu-rack'
  | 'luu-tru-nas'
  | 'tuong-lua'
  | 'co-so-du-lieu'
  | 'dam-may'
  | 'sao-luu'
  | 'cap-mang-lan'
  | 'cap-quang'
  | 'o-mang-am-tuong'
  | 'patch-panel'
  | 'bo-chuyen-quang'
  | 'module-sfp'
  | 'card-mang'
  | 'usb-wi-fi'
  | 'bo-chia-kvm'
  | 'cuon-day-mang'
  | 'thiet-bi-luu-dien'
  | 'pin-du-phong'
  | 'thiet-bi-can-bang-tai'
  | 'may-photocopy'
  | 'may-in-hoa-don'
  | 'may-in-vong-tay'
  | 'may-in-the'
  | 'hop-muc'
  | 'cuon-tem-nhan'
  | 'ma-qr'
  | 'dau-doc-the'
  | 'may-pos'
  | 'may-cham-cong'
  | 'man-hinh-goi-so'
  | 'may-phat-so'
  | 'may-chieu'
  | 'man-chieu'
  | 'tivi'
  | 'loa'
  | 'micro'
  | 'bo-tron-am-thanh'
  | 'bo-dam'
  | 'camera-giam-sat'
  | 'camera-mai-vom'
  | 'dau-ghi-hinh'
  | 'may-anh'
  | 'chuong-cua-co-hinh'
  | 'cap-hdmi'
  | 'giuong-benh'
  | 'bang-ca'
  | 'xe-lan'
  | 'khung-tap-di'
  | 'coc-truyen-dich'
  | 'xe-tiem'
  | 'tu-dau-giuong'
  | 'rem-ngan-giuong'
  | 'ong-nghe'
  | 'may-do-huyet-ap'
  | 'nhiet-ke'
  | 'may-do-spo2'
  | 'monitor-benh-nhan'
  | 'may-dien-tim'
  | 'may-soc-tim'
  | 'binh-oxy'
  | 'may-tho'
  | 'may-hut-dich'
  | 'bom-tiem-dien'
  | 'may-truyen-dich'
  | 'can-suc-khoe'
  | 'hop-so-cuu'
  | 'xe-cuu-thuong'
  | 'chuong-goi-y-ta'
  | 'long-ap-so-sinh'
  | 'may-sieu-am'
  | 'may-x-quang'
  | 'may-ct'
  | 'may-mri'
  | 'may-c-arm'
  | 'may-noi-soi'
  | 'ban-mo'
  | 'den-phau-thuat'
  | 'may-gay-me'
  | 'may-chay-than'
  | 'ghe-nha-khoa'
  | 'kinh-hien-vi'
  | 'may-ly-tam'
  | 'may-xet-nghiem'
  | 'ong-nghiem'
  | 'binh-thi-nghiem'
  | 'tu-an-toan-sinh-hoc'
  | 'tu-lanh-y-te'
  | 'noi-hap-tiet-trung'
  | 'may-do-duong-huyet'
  | 'bom-kim-tiem'
  | 'tui-mau'
  | 'thuoc-vien'
  | 'lo-thuoc'
  | 'khau-trang'
  | 'ban-hop'
  | 'quay-tiep-nhan'
  | 'ghe-cho'
  | 'ghe-tua'
  | 'ghe-don'
  | 'sofa'
  | 'tu-ho-so'
  | 'tu-ngan-keo'
  | 'tu-ca-nhan'
  | 'ket-sat'
  | 'ke-sach'
  | 'bang-trang'
  | 'dong-ho'
  | 'den-ban'
  | 'xe-day-hang'
  | 'hop-luu-tru'
  | 'thung-rac-y-te'
  | 'may-loc-nuoc'
  | 'tu-lanh'
  | 'lo-vi-song'
  | 'may-giat'
  | 'may-say'
  | 'dung-cu-ve-sinh'
  | 'binh-sat-khuan'
  | 'can-dien-tu-de-ban'
  | 'may-lanh'
  | 'quat-dung'
  | 'may-loc-khong-khi'
  | 'may-phat-dien'
  | 'tu-dien'
  | 'o-cam-keo-dai'
  | 'phich-cam'
  | 'cau-dao'
  | 'bong-den'
  | 'den-pin'
  | 'dong-ho-van-nang'
  | 'may-khoan'
  | 'tua-vit'
  | 'kim-bam-mang'
  | 'co-le'
  | 'dao-roc-giay'
  | 'thuoc-cuon'
  | 'sung-ban-keo'
  | 'binh-chua-chay'
  | 'dau-bao-khoi'
  | 'may-bom-nuoc'
  | 'van-nuoc'
  | 'thang-may'
  | 'xe-o-to'
  | 'hop-phu-tung'
  | 'nhan-vien'
  | 'nhom-nhan-su'
  | 'the-nhan-vien'
  | 'bac-si'
  | 'dieu-duong'
  | 'quan-tri-vien'
  | 'benh-vien'
  | 'khoa-phong'
  | 'vi-tri-benh-vien'
  | 'vi-tri'
  | 'tang'
  | 'tang-ham'
  | 'khu-ngoai-troi'
  | 'phong-lam-viec'
  | 'ban-do-mat-bang'
  | 'xem-tren-3d'
  | 'may-dang-su-dung'
  | 'chua-co-may'
  | 'cho-thu-hoi'
  | 'ban-giao'
  | 'dieu-chuyen'
  | 'kiem-ke'
  | 'nhom-tai-san'
  | 'the-tai-san'
  | 'kho-vat-tu'
  | 'phan-mem'
  | 'he-thong-his'
  | 'benh-an-dien-tu'
  | 'he-thong-lis'
  | 'hinh-anh-pacs'
  | 'giam-sat-he-thong'
  | 'may-ao'
  | 'ket-noi-vpn'
  | 'tai-khoan'
  | 'bao-mat'
  | 'mat-khau'
  | 'xac-thuc-hai-lop'
  | 'ban-quyen'
  | 'chu-ky-so'
  | 'thu-dien-tu'
  | 'dich-vu-dung-chung'
  | 'lich-gia-han'
  | 'ho-tro-ky-thuat'
  | 'canh-bao'
  | 'loc-danh-sach'
  | 'tim-kiem'
  | 'nhat-ky'
  | 'bao-cao'
  | 'cau-hinh'
  | 'dong-bo'
  | 'hoan-tat-thu-hoi'
  | 'khoi-phuc-nhan-vien'
  | 'xoa-ho-so'
  | 'them-nhan-vien'
  | 'sua-ho-so'
  | 'danh-dau-nghi-viec'
  | 'chuyen-khoa-phong'
  | 'cap-dich-vu'
  | 'thu-hoi-dich-vu'
  | 'khoa-tai-khoan'
  | 'mo-khoa'
  | 'phan-quyen'
  | 'gia-han'
  | 'het-han'
  | 'xac-nhan-ban-giao'
  | 'ly-do-quyet-dinh'
  | 'xoa-thung-rac'
  | 'xoa-nap-mo'
  | 'dang-xuat'
  | 'dat-lai-mat-khau'
  | 'doi-vi-tri-may'
  | 'go-may-khoi-so-do'
  | 'may-chu-hoat-dong'
  | 'may-chu-ngoai-tuyen'
  | 'canh-bao-may-chu'
  | 'luu-thay-doi'
  | 'can-chu-y'
  | 'xac-nhan'
  | 'chan-truy-cap'
  | 'thong-tin'
  | 'nhap-du-lieu-may-tinh'
  | 'chon-tep'
  | 'tai-tep-mau';

export interface MyDncIconPair {
  light: string;
  dark: string;
}

const MYDNC_ICON_SET: ReadonlySet<string> = new Set([
  'ban-go-ngan',
  'ban-go-dai',
  'ban-kham-benh',
  'bo-chia-hdmi',
  'bo-han-chi',
  'bo-dung-cu-sua-chua',
  'bua-cao-su',
  'bua-sung-de',
  'dien-thoai-ban',
  'ghe-bo',
  'ghe-truong-khoa',
  'ghe-xoay-ni',
  'may-chu-rack',
  'may-tinh-bang',
  'ke-sat-5-tang',
  'may-do-cap',
  'may-hut-am',
  'may-in-ma-vach',
  'may-in-van-phong',
  'may-in-mau',
  'kiosk-thong-tin',
  'may-quet-ma-vach',
  'may-scan',
  'may-tinh',
  'thang-nhom',
  'laptop',
  'man-hinh',
  'may-lien-man-hinh',
  'thung-may',
  'mini-pc',
  'ban-phim',
  'chuot-may-tinh',
  'webcam',
  'tai-nghe-co-mic',
  'dien-thoai-di-dong',
  'usb-luu-tru',
  'o-cung-hdd',
  'o-ssd',
  'ssd-m-2',
  'bo-nho-ram',
  'vi-xu-ly',
  'bo-mach-chu',
  'card-do-hoa',
  'quat-tan-nhiet',
  'nguon-may-tinh',
  'o-dia-quang',
  'the-nho',
  'de-ket-noi',
  'sac-laptop',
  'but-cam-ung',
  'thiet-bi-mang',
  'switch-mang',
  'router-wi-fi',
  'diem-truy-cap',
  'wi-fi',
  'modem-quang',
  'tu-rack',
  'luu-tru-nas',
  'tuong-lua',
  'co-so-du-lieu',
  'dam-may',
  'sao-luu',
  'cap-mang-lan',
  'cap-quang',
  'o-mang-am-tuong',
  'patch-panel',
  'bo-chuyen-quang',
  'module-sfp',
  'card-mang',
  'usb-wi-fi',
  'bo-chia-kvm',
  'cuon-day-mang',
  'thiet-bi-luu-dien',
  'pin-du-phong',
  'thiet-bi-can-bang-tai',
  'may-photocopy',
  'may-in-hoa-don',
  'may-in-vong-tay',
  'may-in-the',
  'hop-muc',
  'cuon-tem-nhan',
  'ma-qr',
  'dau-doc-the',
  'may-pos',
  'may-cham-cong',
  'man-hinh-goi-so',
  'may-phat-so',
  'may-chieu',
  'man-chieu',
  'tivi',
  'loa',
  'micro',
  'bo-tron-am-thanh',
  'bo-dam',
  'camera-giam-sat',
  'camera-mai-vom',
  'dau-ghi-hinh',
  'may-anh',
  'chuong-cua-co-hinh',
  'cap-hdmi',
  'giuong-benh',
  'bang-ca',
  'xe-lan',
  'khung-tap-di',
  'coc-truyen-dich',
  'xe-tiem',
  'tu-dau-giuong',
  'rem-ngan-giuong',
  'ong-nghe',
  'may-do-huyet-ap',
  'nhiet-ke',
  'may-do-spo2',
  'monitor-benh-nhan',
  'may-dien-tim',
  'may-soc-tim',
  'binh-oxy',
  'may-tho',
  'may-hut-dich',
  'bom-tiem-dien',
  'may-truyen-dich',
  'can-suc-khoe',
  'hop-so-cuu',
  'xe-cuu-thuong',
  'chuong-goi-y-ta',
  'long-ap-so-sinh',
  'may-sieu-am',
  'may-x-quang',
  'may-ct',
  'may-mri',
  'may-c-arm',
  'may-noi-soi',
  'ban-mo',
  'den-phau-thuat',
  'may-gay-me',
  'may-chay-than',
  'ghe-nha-khoa',
  'kinh-hien-vi',
  'may-ly-tam',
  'may-xet-nghiem',
  'ong-nghiem',
  'binh-thi-nghiem',
  'tu-an-toan-sinh-hoc',
  'tu-lanh-y-te',
  'noi-hap-tiet-trung',
  'may-do-duong-huyet',
  'bom-kim-tiem',
  'tui-mau',
  'thuoc-vien',
  'lo-thuoc',
  'khau-trang',
  'ban-hop',
  'quay-tiep-nhan',
  'ghe-cho',
  'ghe-tua',
  'ghe-don',
  'sofa',
  'tu-ho-so',
  'tu-ngan-keo',
  'tu-ca-nhan',
  'ket-sat',
  'ke-sach',
  'bang-trang',
  'dong-ho',
  'den-ban',
  'xe-day-hang',
  'hop-luu-tru',
  'thung-rac-y-te',
  'may-loc-nuoc',
  'tu-lanh',
  'lo-vi-song',
  'may-giat',
  'may-say',
  'dung-cu-ve-sinh',
  'binh-sat-khuan',
  'can-dien-tu-de-ban',
  'may-lanh',
  'quat-dung',
  'may-loc-khong-khi',
  'may-phat-dien',
  'tu-dien',
  'o-cam-keo-dai',
  'phich-cam',
  'cau-dao',
  'bong-den',
  'den-pin',
  'dong-ho-van-nang',
  'may-khoan',
  'tua-vit',
  'kim-bam-mang',
  'co-le',
  'dao-roc-giay',
  'thuoc-cuon',
  'sung-ban-keo',
  'binh-chua-chay',
  'dau-bao-khoi',
  'may-bom-nuoc',
  'van-nuoc',
  'thang-may',
  'xe-o-to',
  'hop-phu-tung',
  'nhan-vien',
  'nhom-nhan-su',
  'the-nhan-vien',
  'bac-si',
  'dieu-duong',
  'quan-tri-vien',
  'benh-vien',
  'khoa-phong',
  'vi-tri-benh-vien',
  'vi-tri',
  'tang',
  'tang-ham',
  'khu-ngoai-troi',
  'phong-lam-viec',
  'ban-do-mat-bang',
  'xem-tren-3d',
  'may-dang-su-dung',
  'chua-co-may',
  'cho-thu-hoi',
  'ban-giao',
  'dieu-chuyen',
  'kiem-ke',
  'nhom-tai-san',
  'the-tai-san',
  'kho-vat-tu',
  'phan-mem',
  'he-thong-his',
  'benh-an-dien-tu',
  'he-thong-lis',
  'hinh-anh-pacs',
  'giam-sat-he-thong',
  'may-ao',
  'ket-noi-vpn',
  'tai-khoan',
  'bao-mat',
  'mat-khau',
  'xac-thuc-hai-lop',
  'ban-quyen',
  'chu-ky-so',
  'thu-dien-tu',
  'dich-vu-dung-chung',
  'lich-gia-han',
  'ho-tro-ky-thuat',
  'canh-bao',
  'loc-danh-sach',
  'tim-kiem',
  'nhat-ky',
  'bao-cao',
  'cau-hinh',
  'dong-bo',
  'hoan-tat-thu-hoi',
  'khoi-phuc-nhan-vien',
  'xoa-ho-so',
  'them-nhan-vien',
  'sua-ho-so',
  'danh-dau-nghi-viec',
  'chuyen-khoa-phong',
  'cap-dich-vu',
  'thu-hoi-dich-vu',
  'khoa-tai-khoan',
  'mo-khoa',
  'phan-quyen',
  'gia-han',
  'het-han',
  'xac-nhan-ban-giao',
  'ly-do-quyet-dinh',
  'xoa-thung-rac',
  'xoa-nap-mo',
  'dang-xuat',
  'dat-lai-mat-khau',
  'doi-vi-tri-may',
  'go-may-khoi-so-do',
  'may-chu-hoat-dong',
  'may-chu-ngoai-tuyen',
  'canh-bao-may-chu',
  'luu-thay-doi',
  'can-chu-y',
  'xac-nhan',
  'chan-truy-cap',
  'thong-tin',
  'nhap-du-lieu-may-tinh',
  'chon-tep',
  'tai-tep-mau',
]);

/** Các biểu tượng có bản SVG-nho tinh giản riêng cho cỡ 16–24px */
const MYDNC_MINI_ICON_SET: ReadonlySet<string> = new Set([
  'hoan-tat-thu-hoi',
  'khoi-phuc-nhan-vien',
  'xoa-ho-so',
  'nhan-vien',
  'them-nhan-vien',
  'sua-ho-so',
  'danh-dau-nghi-viec',
  'chuyen-khoa-phong',
  'cap-dich-vu',
  'thu-hoi-dich-vu',
  'cho-thu-hoi',
  'khoa-tai-khoan',
  'mo-khoa',
  'phan-quyen',
  'gia-han',
  'het-han',
  'xac-nhan-ban-giao',
  'ly-do-quyet-dinh',
  'xoa-thung-rac',
  'xoa-nap-mo',
  'dang-xuat',
  'dat-lai-mat-khau',
  'doi-vi-tri-may',
  'go-may-khoi-so-do',
  'may-chu-hoat-dong',
  'may-chu-ngoai-tuyen',
  'canh-bao-may-chu',
  'luu-thay-doi',
  'dieu-chuyen',
  'can-chu-y',
  'xac-nhan',
  'chan-truy-cap',
  'thong-tin',
  'nhap-du-lieu-may-tinh',
  'chon-tep',
  'tai-tep-mau',
]);

/**
 * Danh mục gọn 250 biểu tượng MyDNC-250 [id, tenChuanHoa, tuKhoaChuanHoa, uuTien25MonGoc].
 */
const MYDNC_CATALOG: ReadonlyArray<readonly [MyDncIconId, string, string, 0 | 1]> = [
  ["ban-go-ngan", "ban go 1.2m", "ban go 1.2m desk ban lam viec ngan", 1],
  ["ban-go-dai", "ban go 1.8m", "ban go 1.8m desk ban lam viec dai", 1],
  ["ban-kham-benh", "ban kham benh", "ban kham benh tai nha giuong kham di dong", 1],
  ["bo-chia-hdmi", "bo chia hdmi", "bo chia cong hdmi ugreen splitter hub", 1],
  ["bo-han-chi", "bo han chi", "bo dung cu han chi mo han thiec", 1],
  ["bo-dung-cu-sua-chua", "bo dung cu sua chua", "tolsen thung do nghe kem cat tua vit impact tool toolbox", 1],
  ["bua-cao-su", "bua cao su", "bua cao su 220g mallet", 1],
  ["bua-sung-de", "bua sung de", "bua sung de can nhua 25cm bua nho dinh", 1],
  ["dien-thoai-ban", "dien thoai ban", "dien thoai panasonic kx ts500mxw ip phone tong dai", 1],
  ["ghe-bo", "ghe bo", "ghe xep nam thu gian", 1],
  ["ghe-truong-khoa", "ghe truong khoa", "ghe giam doc lanh dao the one", 1],
  ["ghe-xoay-ni", "ghe xoay ni", "ghe van phong the one ghe xoay", 1],
  ["may-chu-rack", "may chu rack", "he thong may server dell poweredge r760xs 12 x 3.5 silver 4416 may chu may chu va luu tru", 1],
  ["may-tinh-bang", "may tinh bang", "ipad apple tablet", 1],
  ["ke-sat-5-tang", "ke sat 5 tang", "ke sat gia ke kho", 1],
  ["may-do-cap", "may do cap", "may do tin hieu cable nf 868 nf 868 tester do day mang", 1],
  ["may-hut-am", "may hut am", "may hut am cong nghiep harison hd 45be", 1],
  ["may-in-ma-vach", "may in ma vach", "may in barcode xprinter godex g530 in tem nhan", 1],
  ["may-in-van-phong", "may in van phong", "may in may in canon laser may in van phong va y te", 1],
  ["may-in-mau", "may in mau", "may in mau hp 8210 inkjet", 1],
  ["kiosk-thong-tin", "kiosk thong tin", "may kiosk thong tin quay tu phuc vu tra cuu", 1],
  ["may-quet-ma-vach", "may quet ma vach", "zebra dau doc barcode may ban ma vach", 1],
  ["may-scan", "may scan", "may scan epson may quet tai lieu flatbed", 1],
  ["may-tinh", "may tinh", "may tinh bo may tinh pc computer desktop", 1],
  ["thang-nhom", "thang nhom", "thang nhom chu a thang gap", 1],
  ["laptop", "laptop", "may tinh xach tay notebook", 0],
  ["man-hinh", "man hinh", "monitor xem may tinh man hinh roi", 0],
  ["may-lien-man-hinh", "may lien man hinh", "all in one aio may tinh", 0],
  ["thung-may", "thung may", "case may tinh tower workstation cpu", 0],
  ["mini-pc", "mini pc", "nuc thin client", 0],
  ["ban-phim", "ban phim", "keyboard", 0],
  ["chuot-may-tinh", "chuot may tinh", "mouse khong day", 0],
  ["webcam", "webcam", "camera usb", 0],
  ["tai-nghe-co-mic", "tai nghe co mic", "headset headphone", 0],
  ["dien-thoai-di-dong", "dien thoai di dong", "smartphone iphone android", 0],
  ["usb-luu-tru", "usb luu tru", "usb flash drive", 0],
  ["o-cung-hdd", "o cung hdd", "hdd disk co", 0],
  ["o-ssd", "o ssd", "o cung the ran sata", 0],
  ["ssd-m-2", "ssd m.2", "o dia nvme", 0],
  ["bo-nho-ram", "bo nho ram", "thanh ram ddr memory", 0],
  ["vi-xu-ly", "vi xu ly", "cpu processor chip", 0],
  ["bo-mach-chu", "bo mach chu", "mainboard motherboard", 0],
  ["card-do-hoa", "card do hoa", "vga gpu card man hinh", 0],
  ["quat-tan-nhiet", "quat tan nhiet", "cooling fan", 0],
  ["nguon-may-tinh", "nguon may tinh", "psu power supply bo nguon", 0],
  ["o-dia-quang", "o dia quang", "cd dvd rom", 0],
  ["the-nho", "the nho", "micro sd storage", 0],
  ["de-ket-noi", "de ket noi", "hub usb type c dock chuyen doi", 0],
  ["sac-laptop", "sac laptop", "adapter sac may tinh", 0],
  ["but-cam-ung", "but cam ung", "stylus apple pencil", 0],
  ["thiet-bi-mang", "thiet bi mang", "thiet bi mang switch router wifi so do lan", 0],
  ["switch-mang", "switch mang", "switch bo chuyen mach poe", 0],
  ["router-wi-fi", "router wi fi", "bo dinh tuyen phat wifi", 0],
  ["diem-truy-cap", "diem truy cap", "wifi access point ap", 0],
  ["wi-fi", "wi fi", "wifi wireless khong day", 0],
  ["modem-quang", "modem quang", "ont onu cuc mang", 0],
  ["tu-rack", "tu rack", "tu mang server 42u", 0],
  ["luu-tru-nas", "luu tru nas", "san o cung mang storage", 0],
  ["tuong-lua", "tuong lua", "firewall bao mat", 0],
  ["co-so-du-lieu", "co so du lieu", "database sql postgresql", 0],
  ["dam-may", "dam may", "cloud upload", 0],
  ["sao-luu", "sao luu", "backup khoi phuc", 0],
  ["cap-mang-lan", "cap mang lan", "rj45 cat6 day mang", 0],
  ["cap-quang", "cap quang", "fiber day nhay quang", 0],
  ["o-mang-am-tuong", "o mang am tuong", "faceplate o cam lan", 0],
  ["patch-panel", "patch panel", "thanh dau noi phoi mang", 0],
  ["bo-chuyen-quang", "bo chuyen quang", "converter media converter", 0],
  ["module-sfp", "module sfp", "transceiver module quang", 0],
  ["card-mang", "card mang", "nic ethernet", 0],
  ["usb-wi-fi", "usb wi fi", "wifi dongle adapter", 0],
  ["bo-chia-kvm", "bo chia kvm", "chuyen man hinh", 0],
  ["cuon-day-mang", "cuon day mang", "cap thung cap cuon", 0],
  ["thiet-bi-luu-dien", "thiet bi luu dien", "ups bo tich dien", 0],
  ["pin-du-phong", "pin du phong", "ac quy battery", 0],
  ["thiet-bi-can-bang-tai", "thiet bi can bang tai", "load balancer gateway", 0],
  ["may-photocopy", "may photocopy", "may sao chup da nang", 0],
  ["may-in-hoa-don", "may in hoa don", "may in bill in nhiet phieu thu", 0],
  ["may-in-vong-tay", "may in vong tay", "in vong benh nhan", 0],
  ["may-in-the", "may in the", "may in the nhua id card", 0],
  ["hop-muc", "hop muc", "cartridge toner muc in", 0],
  ["cuon-tem-nhan", "cuon tem nhan", "giay in nhiet nhan barcode", 0],
  ["ma-qr", "ma qr", "qr code tai san", 0],
  ["dau-doc-the", "dau doc the", "cccd can cuoc bhyt nfc rfid", 0],
  ["may-pos", "may pos", "may quet the thanh toan", 0],
  ["may-cham-cong", "may cham cong", "van tay sinh trac hoc", 0],
  ["man-hinh-goi-so", "man hinh goi so", "xep hang benh nhan hien thi", 0],
  ["may-phat-so", "may phat so", "lay so thu tu ticket", 0],
  ["may-chieu", "may chieu", "projector", 0],
  ["man-chieu", "man chieu", "man trinh chieu", 0],
  ["tivi", "tivi", "smart tv truyen hinh", 0],
  ["loa", "loa", "speaker loa vi tinh", 0],
  ["micro", "micro", "mic microphone ghi am", 0],
  ["bo-tron-am-thanh", "bo tron am thanh", "mixer ampli", 0],
  ["bo-dam", "bo dam", "radio lien lac", 0],
  ["camera-giam-sat", "camera giam sat", "cctv camera ip an ninh", 0],
  ["camera-mai-vom", "camera mai vom", "camera dome", 0],
  ["dau-ghi-hinh", "dau ghi hinh", "nvr dvr camera", 0],
  ["may-anh", "may anh", "camera chup anh", 0],
  ["chuong-cua-co-hinh", "chuong cua co hinh", "intercom kiem soat ra vao", 0],
  ["cap-hdmi", "cap hdmi", "day cap hinh anh", 0],
  ["giuong-benh", "giuong benh", "giuong noi tru y te", 0],
  ["bang-ca", "bang ca", "cang cuu thuong xe day benh nhan", 0],
  ["xe-lan", "xe lan", "wheelchair", 0],
  ["khung-tap-di", "khung tap di", "dung cu phuc hoi chuc nang", 0],
  ["coc-truyen-dich", "coc truyen dich", "gia treo dich truyen iv", 0],
  ["xe-tiem", "xe tiem", "xe day thuoc tiem dung cu y te", 0],
  ["tu-dau-giuong", "tu dau giuong", "tu benh nhan", 0],
  ["rem-ngan-giuong", "rem ngan giuong", "binh phong rem y te", 0],
  ["ong-nghe", "ong nghe", "ong kham stethoscope", 0],
  ["may-do-huyet-ap", "may do huyet ap", "may do huyet ap ke bp", 0],
  ["nhiet-ke", "nhiet ke", "do than nhiet hong ngoai", 0],
  ["may-do-spo2", "may do spo2", "oxy mau kep ngon tay spo", 0],
  ["monitor-benh-nhan", "monitor benh nhan", "theo doi sinh hieu patient monitor", 0],
  ["may-dien-tim", "may dien tim", "ecg ekg", 0],
  ["may-soc-tim", "may soc tim", "khu rung tim aed", 0],
  ["binh-oxy", "binh oxy", "binh oxy o2 khi y te", 0],
  ["may-tho", "may tho", "ho hap ventilator", 0],
  ["may-hut-dich", "may hut dich", "may hut dom", 0],
  ["bom-tiem-dien", "bom tiem dien", "syringe pump", 0],
  ["may-truyen-dich", "may truyen dich", "infusion pump", 0],
  ["can-suc-khoe", "can suc khoe", "can dien tu", 0],
  ["hop-so-cuu", "hop so cuu", "tui cap cuu tu thuoc", 0],
  ["xe-cuu-thuong", "xe cuu thuong", "ambulance", 0],
  ["chuong-goi-y-ta", "chuong goi y ta", "goi dieu duong bao khan", 0],
  ["long-ap-so-sinh", "long ap so sinh", "long ap tre so sinh", 0],
  ["may-sieu-am", "may sieu am", "ultrasound", 0],
  ["may-x-quang", "may x quang", "xray x ray chup phim", 0],
  ["may-ct", "may ct", "chup cat lop scanner", 0],
  ["may-mri", "may mri", "cong huong tu", 0],
  ["may-c-arm", "may c arm", "dsa may chup mach", 0],
  ["may-noi-soi", "may noi soi", "endoscope", 0],
  ["ban-mo", "ban mo", "phau thuat", 0],
  ["den-phau-thuat", "den phau thuat", "den mo", 0],
  ["may-gay-me", "may gay me", "gay me hoi suc", 0],
  ["may-chay-than", "may chay than", "loc mau than nhan tao", 0],
  ["ghe-nha-khoa", "ghe nha khoa", "ghe rang", 0],
  ["kinh-hien-vi", "kinh hien vi", "microscope", 0],
  ["may-ly-tam", "may ly tam", "centrifuge", 0],
  ["may-xet-nghiem", "may xet nghiem", "huyet hoc sinh hoa mien dich analyzer lis", 0],
  ["ong-nghiem", "ong nghiem", "ong lay mau mau", 0],
  ["binh-thi-nghiem", "binh thi nghiem", "hoa chat thuoc thu", 0],
  ["tu-an-toan-sinh-hoc", "tu an toan sinh hoc", "tu cay phong lab", 0],
  ["tu-lanh-y-te", "tu lanh y te", "tu dong vaccine bao quan mau", 0],
  ["noi-hap-tiet-trung", "noi hap tiet trung", "autoclave khu khuan", 0],
  ["may-do-duong-huyet", "may do duong huyet", "glucose duong mau", 0],
  ["bom-kim-tiem", "bom kim tiem", "ong tiem chung", 0],
  ["tui-mau", "tui mau", "truyen mau", 0],
  ["thuoc-vien", "thuoc vien", "duoc vien nang thuoc tay", 0],
  ["lo-thuoc", "lo thuoc", "chai duoc pham vac xin", 0],
  ["khau-trang", "khau trang", "ppe phong ho", 0],
  ["ban-hop", "ban hop", "ban dai phong hop", 0],
  ["quay-tiep-nhan", "quay tiep nhan", "quay le tan dang ky huong dan", 0],
  ["ghe-cho", "ghe cho", "ghe bang ghe dai", 0],
  ["ghe-tua", "ghe tua", "ghe nhua ghe khach", 0],
  ["ghe-don", "ghe don", "ghe tron", 0],
  ["sofa", "sofa", "ghe sa long", 0],
  ["tu-ho-so", "tu ho so", "tu tai lieu", 0],
  ["tu-ngan-keo", "tu ngan keo", "tu dung do", 0],
  ["tu-ca-nhan", "tu ca nhan", "locker do ca nhan", 0],
  ["ket-sat", "ket sat", "ket tien", 0],
  ["ke-sach", "ke sach", "gia sach", 0],
  ["bang-trang", "bang trang", "bang viet van phong", 0],
  ["dong-ho", "dong ho", "dong ho treo tuong", 0],
  ["den-ban", "den ban", "den doc sach", 0],
  ["xe-day-hang", "xe day hang", "van chuyen xe keo", 0],
  ["hop-luu-tru", "hop luu tru", "thung nhua hop dung ho so", 0],
  ["thung-rac-y-te", "thung rac y te", "rac benh vien", 0],
  ["may-loc-nuoc", "may loc nuoc", "cay nuoc nong lanh", 0],
  ["tu-lanh", "tu lanh", "bao quan thuc an", 0],
  ["lo-vi-song", "lo vi song", "lo ham nong", 0],
  ["may-giat", "may giat", "giat do", 0],
  ["may-say", "may say", "say quan ao", 0],
  ["dung-cu-ve-sinh", "dung cu ve sinh", "choi lau nha xo", 0],
  ["binh-sat-khuan", "binh sat khuan", "nuoc rua tay", 0],
  ["can-dien-tu-de-ban", "can dien tu de ban", "can hang hoa bep", 0],
  ["may-lanh", "may lanh", "dieu hoa khong khi", 0],
  ["quat-dung", "quat dung", "quat dien", 0],
  ["may-loc-khong-khi", "may loc khong khi", "loc bui hepa", 0],
  ["may-phat-dien", "may phat dien", "generator", 0],
  ["tu-dien", "tu dien", "tu dieu khien dien", 0],
  ["o-cam-keo-dai", "o cam keo dai", "day nguon o dien", 0],
  ["phich-cam", "phich cam", "cap nguon", 0],
  ["cau-dao", "cau dao", "cb aptomat", 0],
  ["bong-den", "bong den", "chieu sang den led", 0],
  ["den-pin", "den pin", "soi sang", 0],
  ["dong-ho-van-nang", "dong ho van nang", "dong ho do dien multimeter", 0],
  ["may-khoan", "may khoan", "khoan pin", 0],
  ["tua-vit", "tua vit", "tuoc no vit screwdriver", 0],
  ["kim-bam-mang", "kim bam mang", "kem bam cap rj45 cat day", 0],
  ["co-le", "co le", "mo let dung cu bao tri wrench", 0],
  ["dao-roc-giay", "dao roc giay", "dao cat", 0],
  ["thuoc-cuon", "thuoc cuon", "thuoc day", 0],
  ["sung-ban-keo", "sung ban keo", "keo nen", 0],
  ["binh-chua-chay", "binh chua chay", "binh cuu hoa pccc", 0],
  ["dau-bao-khoi", "dau bao khoi", "bao chay pccc", 0],
  ["may-bom-nuoc", "may bom nuoc", "bom cap nuoc", 0],
  ["van-nuoc", "van nuoc", "van khoa", 0],
  ["thang-may", "thang may", "elevator", 0],
  ["xe-o-to", "xe o to", "xe cong vu xe hoi", 0],
  ["hop-phu-tung", "hop phu tung", "linh kien du phong vat tu khac tai san chung", 0],
  ["nhan-vien", "nhan vien", "nhan su nguoi phu trach id", 0],
  ["nhom-nhan-su", "nhom nhan su", "nhom nguoi khoa phong", 0],
  ["the-nhan-vien", "the nhan vien", "id ho so nhan su", 0],
  ["bac-si", "bac si", "nhan vien y te", 0],
  ["dieu-duong", "dieu duong", "y ta", 0],
  ["quan-tri-vien", "quan tri vien", "admin phan quyen", 0],
  ["benh-vien", "benh vien", "toan vien co so y te", 0],
  ["khoa-phong", "khoa phong", "don vi phong ban", 0],
  ["vi-tri-benh-vien", "vi tri benh vien", "vi tri may tinh so do quay", 0],
  ["vi-tri", "vi tri", "toa do dia diem", 0],
  ["tang", "tang", "tang lau so do", 0],
  ["tang-ham", "tang ham", "ham tang duoi", 0],
  ["khu-ngoai-troi", "khu ngoai troi", "san cay xanh cong vien", 0],
  ["phong-lam-viec", "phong lam viec", "cua phong", 0],
  ["ban-do-mat-bang", "ban do mat bang", "so do vi tri phong", 0],
  ["xem-tren-3d", "xem tren 3d", "khoi mo hinh khong gian", 0],
  ["may-dang-su-dung", "may dang su dung", "may tinh hoat dong online", 0],
  ["chua-co-may", "chua co may", "khong co may tinh phong trong", 0],
  ["cho-thu-hoi", "cho thu hoi", "cho hoan tat thu hoi quyen dich vu", 0],
  ["ban-giao", "ban giao", "cap phat tai san", 0],
  ["dieu-chuyen", "dieu chuyen", "chuyen vi tri thay doi sap xep", 0],
  ["kiem-ke", "kiem ke", "kiem tra doi chieu tai san", 0],
  ["nhom-tai-san", "nhom tai san", "danh muc phan loai", 0],
  ["the-tai-san", "the tai san", "tag nhan tai san", 0],
  ["kho-vat-tu", "kho vat tu", "nha kho luu tru", 0],
  ["phan-mem", "phan mem", "ung dung web code", 0],
  ["he-thong-his", "he thong his", "quan ly benh vien viettel his", 0],
  ["benh-an-dien-tu", "benh an dien tu", "emr ehr ho so benh nhan", 0],
  ["he-thong-lis", "he thong lis", "quan ly xet nghiem", 0],
  ["hinh-anh-pacs", "hinh anh pacs", "chan doan hinh anh ris dicom", 0],
  ["giam-sat-he-thong", "giam sat he thong", "zabbix monitoring", 0],
  ["may-ao", "may ao", "vm vmware ao hoa remote", 0],
  ["ket-noi-vpn", "ket noi vpn", "ket noi tu xa", 0],
  ["tai-khoan", "tai khoan", "user ca nhan dang nhap", 0],
  ["bao-mat", "bao mat", "phan quyen bao ve khien", 0],
  ["mat-khau", "mat khau", "password khoa", 0],
  ["xac-thuc-hai-lop", "xac thuc hai lop", "2fa otp xac thuc 2 lop", 0],
  ["ban-quyen", "ban quyen", "license chung chi chung nhan", 0],
  ["chu-ky-so", "chu ky so", "ky so token", 0],
  ["thu-dien-tu", "thu dien tu", "gmail mail smtp email", 0],
  ["dich-vu-dung-chung", "dich vu dung chung", "thu muc dung chung phan quyen chia se", 0],
  ["lich-gia-han", "lich gia han", "nhac han bao hanh ky han", 0],
  ["ho-tro-ky-thuat", "ho tro ky thuat", "helpdesk ticket yeu cau it", 0],
  ["canh-bao", "canh bao", "su co rui ro", 0],
  ["loc-danh-sach", "loc danh sach", "bo loc filter", 0],
  ["tim-kiem", "tim kiem", "tra cuu search", 0],
  ["nhat-ky", "nhat ky", "lich su thao tac log", 0],
  ["bao-cao", "bao cao", "bieu do thong ke dashboard", 0],
  ["cau-hinh", "cau hinh", "thiet lap cai dat", 0],
  ["dong-bo", "dong bo", "tai lai lam moi refresh tich hop", 0],
  ["hoan-tat-thu-hoi", "hoan tat thu hoi", "hoan tat thu hoi dich vu nhan vien nghi viec", 0],
  ["khoi-phuc-nhan-vien", "khoi phuc nhan vien", "khoi phuc dang lam viec hoan tac nghi viec", 0],
  ["xoa-ho-so", "xoa ho so", "xoa ho so nhan vien vinh vien", 0],
  ["them-nhan-vien", "them nhan vien", "tao ho so nhan su moi", 0],
  ["sua-ho-so", "sua ho so", "chinh sua thong tin nhan vien", 0],
  ["danh-dau-nghi-viec", "danh dau nghi viec", "nghi viec thoi viec nhan su", 0],
  ["chuyen-khoa-phong", "chuyen khoa phong", "dieu chuyen khoa phong nhan vien", 0],
  ["cap-dich-vu", "cap dich vu", "cap phat kich hoat tai khoan dich vu", 0],
  ["thu-hoi-dich-vu", "thu hoi dich vu", "thu hoi khoa go cap phat dich vu", 0],
  ["khoa-tai-khoan", "khoa tai khoan", "khoa tam dung chan dang nhap tai khoan", 0],
  ["mo-khoa", "mo khoa tai khoan", "mo khoa kich hoat lai tai khoan", 0],
  ["phan-quyen", "phan quyen", "quyen truy cap vai tro he thong", 0],
  ["gia-han", "gia han dich vu", "gia han ban quyen chu ky so", 0],
  ["het-han", "het han dich vu", "sap het han qua han nhac han", 0],
  ["xac-nhan-ban-giao", "xac nhan ban giao", "phieu ban giao thiet bi tai khoan", 0],
  ["ly-do-quyet-dinh", "ly do quyet dinh", "ly do so quyet dinh ghi chu nghi viec", 0],
];

function chuanHoaTuKhoa(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/(\d(?:\.\d+)?)\s+m\b/g, '$1m')
    .replace(/[^a-z0-9.]+/g, ' ')
    .trim();
}

/**
 * Trả về cặp đường dẫn SVG Sáng / Tối cho một mã biểu tượng trong kho MyDNC.
 * Tự chọn bản SVG-nho tinh giản cho kích thước 16–24px khi biểu tượng có bản mini.
 */
export function layDuongDanMyDncIcon(id: MyDncIconId | string, size?: number): MyDncIconPair {
  const safeId: MyDncIconId = MYDNC_ICON_SET.has(id) ? (id as MyDncIconId) : 'hop-phu-tung';
  const dungBanNho = size !== undefined && size <= 24 && MYDNC_MINI_ICON_SET.has(safeId);
  if (dungBanNho) {
    return {
      light: `/brand/mydnc-250/mini/light/${safeId}.svg`,
      dark: `/brand/mydnc-250/mini/dark/${safeId}.svg`,
    };
  }
  return {
    light: `/brand/mydnc-250/light/${safeId}.svg`,
    dark: `/brand/mydnc-250/dark/${safeId}.svg`,
  };
}

/** Biểu tượng dự phòng theo nhóm Thiết bị CNTT khi tên thiết bị không khớp từ khóa cụ thể */
export function layIconMacDinhNhomThietBi(nhomThietBi?: string | null): MyDncIconId {
  switch (nhomThietBi) {
    case NHOM_THIET_BI_CNTT.HA_TANG_CNTT:
      return 'may-chu-rack';
    case NHOM_THIET_BI_CNTT.MAY_IN_NGOAI_VI:
      return 'may-in-van-phong';
    case NHOM_THIET_BI_CNTT.DUNG_CU_KY_THUAT:
      return 'bo-dung-cu-sua-chua';
    case NHOM_THIET_BI_CNTT.NOI_THAT_VAN_PHONG:
      return 'ban-go-ngan';
    default:
      return 'hop-phu-tung';
  }
}

const MA_NHOM_TAI_SAN_ICON: Readonly<Record<string, MyDncIconId>> = {
  MAY_CHU: 'may-chu-rack',
  MAY_IN: 'may-in-van-phong',
  MAY_TINH: 'may-tinh',
  THIET_BI_MANG: 'thiet-bi-mang',
};

/**
 * Chọn biểu tượng MyDNC-250 phù hợp cho từng Nhóm tài sản (khớp chuẩn 4 mã gốc
 * MAY_CHU / MAY_IN / MAY_TINH / THIET_BI_MANG và tự động nhận diện nhóm tùy chỉnh theo tên).
 */
export function timIconNhomTaiSan(
  maNhom: string,
  tenNhom: string,
  laMayTinh = false,
): MyDncIconId {
  const mapped = MA_NHOM_TAI_SAN_ICON[maNhom.trim().toUpperCase()];
  if (mapped) return mapped;
  return timIconMyDncTheoTen(tenNhom, laMayTinh ? 'may-tinh' : 'nhom-tai-san');
}

const TU_DUNG_CHUNG = new Set([
  'may',
  'bo',
  'thiet',
  'bi',
  'dung',
  'cu',
  'he',
  'thong',
  'va',
  'cho',
  'tai',
  'nha',
  'van',
  'phong',
  'co',
  'cong',
  'loai',
  'san',
  'nhom',
  'phan',
  'chua',
  'khac',
  'chung',
]);

const TU_KHOA_KY_THUAT = new Set([
  'ups',
  'nas',
  'vpn',
  'kvm',
  'ssd',
  'hdd',
  'ram',
  'cpu',
  'gpu',
  'hdmi',
  'usb',
  'poe',
  'his',
  'lis',
  'pacs',
  'wifi',
  'wi-fi',
  'kiosk',
  'ipad',
  'laptop',
  'webcam',
  'switch',
  'router',
  'modem',
  'scan',
  'scanner',
  'ugreen',
]);

/**
 * Tự động ánh xạ tên thiết bị / tài sản sang biểu tượng phù hợp nhất trong kho 250 SVG MyDNC.
 * Ưu tiên cụm từ đầy đủ (cụm dài hơn thắng cụm ngắn hơn) và 25 món tài sản gốc của bệnh viện.
 */
export function timIconMyDncTheoTen(
  ten: string | null | undefined,
  fallbackId: MyDncIconId = 'hop-phu-tung',
): MyDncIconId {
  const raw = ten?.trim();
  if (!raw) return fallbackId;
  const q = chuanHoaTuKhoa(raw);
  if (!q) return fallbackId;

  const qPadded = ` ${q} `;
  const qTokens = q.split(' ').filter(Boolean);
  const qTokenSet = new Set(qTokens);

  let bestId: MyDncIconId | null = null;
  let bestScore = 0;

  for (const [id, tenNorm, kwNorm, prio] of MYDNC_CATALOG) {
    let score = 0;

    if (q === tenNorm) {
      return id;
    }

    if (tenNorm.length >= 3 && qPadded.includes(` ${tenNorm} `)) {
      score += 120 + tenNorm.length * 2;
    } else if (tenNorm.length >= 4 && q.includes(tenNorm)) {
      score += 90 + tenNorm.length;
    }

    const tenTokens = tenNorm.split(' ').filter(Boolean);
    let matchedTenTokens = 0;
    let matchedSpecificTen = 0;
    for (const tok of tenTokens) {
      if (tok.length >= 2 && qTokenSet.has(tok)) {
        matchedTenTokens += 1;
        if (!TU_DUNG_CHUNG.has(tok)) matchedSpecificTen += 1;
      }
    }

    if (matchedTenTokens > 0) {
      score += matchedSpecificTen * 16 + (matchedTenTokens - matchedSpecificTen) * 4;
      if (matchedTenTokens === tenTokens.length && tenTokens.length >= 2) {
        score += 40 + tenNorm.length;
      }
    }

    if (kwNorm) {
      const kwTokens = kwNorm.split(' ').filter(Boolean);
      const seenKw = new Set<string>();
      for (const tok of kwTokens) {
        if (tok.length < 2 || seenKw.has(tok)) continue;
        seenKw.add(tok);
        if (qTokenSet.has(tok)) {
          score += TU_DUNG_CHUNG.has(tok) ? 2 : TU_KHOA_KY_THUAT.has(tok) ? 22 : 11;
        }
      }
      // Thưởng thêm nếu khớp mã kích thước / model đặc thù như 1.2m, 1.8m, hdmi, ugreen, rack...
      if (qPadded.includes(' 1.2m ') && kwPaddedHas(kwNorm, '1.2m')) score += 60;
      if (qPadded.includes(' 1.8m ') && kwPaddedHas(kwNorm, '1.8m')) score += 60;
    }

    if (score > 0 && prio === 1) {
      score += 8;
    }

    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }

  return bestId && bestScore >= 20 ? bestId : fallbackId;
}

function kwPaddedHas(kwNorm: string, needle: string): boolean {
  return ` ${kwNorm} `.includes(` ${needle} `);
}

export function timIconThietBiCntt(
  tenThietBi: string | null | undefined,
  nhomThietBi?: string | null,
): MyDncIconId {
  return timIconMyDncTheoTen(tenThietBi, layIconMacDinhNhomThietBi(nhomThietBi));
}

const QUY_TAC_ICON_DICH_VU_CNTT: ReadonlyArray<readonly [RegExp, MyDncIconId]> = [
  [/\bhis\b|kham chua benh/, 'he-thong-his'],
  [/\blis\b|xet nghiem/, 'he-thong-lis'],
  [/\bpacs\b|\bris\b|chan doan hinh anh/, 'hinh-anh-pacs'],
  [/\bemr\b|benh an dien tu|benh an/, 'benh-an-dien-tu'],
  [/chu ky so|\bcks\b|\bca\b|usb token|\btoken\b/, 'chu-ky-so'],
  [/gmail|email|\bmail\b|thu dien tu|outlook|exchange/, 'thu-dien-tu'],
  [/\bvpn\b|wireguard|openvpn|forticlient/, 'ket-noi-vpn'],
  [/office|microsoft|m365|ban quyen|license|windows|adobe/, 'ban-quyen'],
  [/zabbix|giam sat|monitor/, 'giam-sat-he-thong'],
  [/may ao|vmware|proxmox|\bvps\b|hyper v/, 'may-ao'],
  [/bao mat|diet virus|antivirus|kaspersky|crowdstrike|\bedr\b|firewall|tuong lua/, 'bao-mat'],
  [/\b2fa\b|\bmfa\b|xac thuc|otp/, 'xac-thuc-hai-lop'],
  [/tai khoan|\bldap\b|\bsso\b|active directory|domain/, 'tai-khoan'],
  [/dung chung|he thong chung/, 'dich-vu-dung-chung'],
];

/**
 * Chọn biểu tượng SVG phù hợp trong nhóm 10-dich-vu của kho MyDNC-250 cho từng dịch vụ CNTT.
 */
export function timIconDichVuCntt(
  tenDichVu: string | null | undefined,
  maDichVu?: string | null,
): MyDncIconId {
  const combined = chuanHoaTuKhoa(`${tenDichVu ?? ''} ${maDichVu ?? ''}`);
  if (!combined) return 'phan-mem';
  for (const [pattern, iconId] of QUY_TAC_ICON_DICH_VU_CNTT) {
    if (pattern.test(combined)) return iconId;
  }
  return 'phan-mem';
}
