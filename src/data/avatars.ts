import { AvatarOption, WorldId } from '../types';

export const AVATARS: AvatarOption[] = [
  {
    id: 'leo',
    name: 'Leo',
    titleTh: 'นักสำรวจท้องฟ้า',
    image: '/src/assets/images/avatar_explorer_leo_1798194638557.jpg',
    bgClass: 'bg-sky-100',
    accentColor: '#0284c7',
  },
  {
    id: 'mina',
    name: 'Mina',
    titleTh: 'จอมเวทแห่งดวงดาว',
    image: '/src/assets/images/avatar_wizard_mina_1798194637093.jpg',
    bgClass: 'bg-violet-100',
    accentColor: '#7c3aed',
  },
  {
    id: 'kai',
    name: 'Kai',
    titleTh: 'ผู้พิทักษ์ป่ามหัศจรรย์',
    image: '/src/assets/images/avatar_ranger_kai_1798194640185.jpg',
    bgClass: 'bg-emerald-100',
    accentColor: '#059669',
  },
  {
    id: 'ruby',
    name: 'Ruby',
    titleTh: 'อัศวินน้อยแห่งแสง',
    image: '/src/assets/images/avatar_knight_ruby_1798194640089.jpg',
    bgClass: 'bg-rose-100',
    accentColor: '#db2777',
  },
];

export const AGE_GROUPS = [
  { id: '6-8', label: '6–8 ปี', subtitle: 'เริ่มต้นสนุกกับคำศัพท์ง่าย ๆ' },
  { id: '9-11', label: '9–11 ปี', subtitle: 'ฝึกแต่งประโยคและท้าทายสมอง' },
  { id: '12-14', label: '12–14 ปี', subtitle: 'เพิ่มคลังคำศัพท์ใช้จริง' },
  { id: '15+', label: '15 ปีขึ้นไป', subtitle: 'ทบทวนพื้นฐานอย่างมั่นใจ' },
];

export const LEARNING_INTERESTS: { id: WorldId; label: string; desc: string }[] = [
  { id: 'animals', label: 'สัตว์และธรรมชาติ', desc: 'Animal Kingdom' },
  { id: 'food', label: 'อาหารและขนม', desc: 'Food Paradise' },
  { id: 'colors', label: 'สีสันและศิลปะ', desc: 'Color Forest' },
  { id: 'fruits', label: 'ผลไม้แสนอร่อย', desc: 'Fruit Island' },
  { id: 'school', label: 'โรงเรียนและการเรียน', desc: 'School Town' },
  { id: 'travel', label: 'ท่องเที่ยวผจญภัย', desc: 'Travel World' },
  { id: 'daily', label: 'ชีวิตประจำวัน', desc: 'Daily Life City' },
];

export function getAvatarById(id?: string): AvatarOption {
  return AVATARS.find((a) => a.id === id) || AVATARS[0];
}
