import { WorldId } from '../types';

export type PlacementQuestion =
  | {
      id: string;
      type: 'multiple-choice';
      worldId: WorldId;
      promptTh: string;
      promptEn?: string;
      options: string[];
      correctAnswer: string;
      explanationTh: string;
    }
  | {
      id: string;
      type: 'picture';
      worldId: WorldId;
      promptTh: string;
      targetWord: string;
      options: { id: string; emoji: string; label: string; colorHex?: string }[];
      correctOptionId: string;
      explanationTh: string;
    }
  | {
      id: string;
      type: 'matching';
      worldId: WorldId;
      promptTh: string;
      pairs: { word: string; meaningTh: string }[];
      explanationTh: string;
    };

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pq-1',
    type: 'multiple-choice',
    worldId: 'animals',
    promptTh: 'คำว่า "Elephant" หมายถึงสัตว์ชนิดใด?',
    promptEn: 'Elephant',
    options: ['สิงโต', 'ช้าง', 'ยีราฟ', 'โลมา'],
    correctAnswer: 'ช้าง',
    explanationTh: 'Elephant แปลว่า ช้าง เป็นสัตว์บกที่มีงวงยาว',
  },
  {
    id: 'pq-2',
    type: 'picture',
    worldId: 'fruits',
    promptTh: 'เลือกภาพที่ตรงกับคำว่า "Strawberry"',
    targetWord: 'Strawberry',
    options: [
      { id: 'apple', emoji: '🍎', label: 'Apple' },
      { id: 'strawberry', emoji: '🍓', label: 'Strawberry' },
      { id: 'banana', emoji: '🍌', label: 'Banana' },
      { id: 'mango', emoji: '🥭', label: 'Mango' },
    ],
    correctOptionId: 'strawberry',
    explanationTh: 'Strawberry คือ สตรอว์เบอร์รี ผลไม้สีแดงลูกเล็กรสหวานอมเปรี้ยว',
  },
  {
    id: 'pq-3',
    type: 'matching',
    worldId: 'colors',
    promptTh: 'จับคู่คำศัพท์ภาษาอังกฤษกับความหมายภาษาไทยให้ถูกต้อง',
    pairs: [
      { word: 'Blue', meaningTh: 'สีฟ้า' },
      { word: 'Yellow', meaningTh: 'สีเหลือง' },
      { word: 'Green', meaningTh: 'สีเขียว' },
    ],
    explanationTh: 'Blue = สีฟ้า, Yellow = สีเหลือง และ Green = สีเขียว',
  },
  {
    id: 'pq-4',
    type: 'picture',
    worldId: 'food',
    promptTh: 'เลือกภาพที่ตรงกับคำว่า "Pizza"',
    targetWord: 'Pizza',
    options: [
      { id: 'salad', emoji: '🥗', label: 'Salad' },
      { id: 'noodles', emoji: '🍜', label: 'Noodles' },
      { id: 'pizza', emoji: '🍕', label: 'Pizza' },
      { id: 'bread', emoji: '🍞', label: 'Bread' },
    ],
    correctOptionId: 'pizza',
    explanationTh: 'Pizza คือ พิซซ่า อาหารยอดนิยมที่มีชีสและซอสมะเขือเทศ',
  },
  {
    id: 'pq-5',
    type: 'multiple-choice',
    worldId: 'school',
    promptTh: 'เติมคำในประโยคให้ถูกต้อง: "I draw a castle with my ___."',
    promptEn: 'I draw a castle with my ___.',
    options: ['pencil', 'soup', 'rabbit', 'ship'],
    correctAnswer: 'pencil',
    explanationTh: 'เราใช้ pencil (ดินสอ) ในการวาดรูปปราสาท',
  },
  {
    id: 'pq-6',
    type: 'picture',
    worldId: 'travel',
    promptTh: 'เลือกภาพที่ตรงกับคำว่า "Airplane"',
    targetWord: 'Airplane',
    options: [
      { id: 'ship', emoji: '🚢', label: 'Ship' },
      { id: 'train', emoji: '🚆', label: 'Train' },
      { id: 'bicycle', emoji: '🚲', label: 'Bicycle' },
      { id: 'airplane', emoji: '✈️', label: 'Airplane' },
    ],
    correctOptionId: 'airplane',
    explanationTh: 'Airplane คือ เครื่องบิน ใช้เดินทางบนท้องฟ้า',
  },
  {
    id: 'pq-7',
    type: 'multiple-choice',
    worldId: 'daily',
    promptTh: 'ประโยค "Take an umbrella before it rains." หมายถึงอะไร?',
    promptEn: 'Take an umbrella before it rains.',
    options: [
      'ดื่มนมอุ่นก่อนเข้านอน',
      'พกร่มไปด้วยก่อนฝนตก',
      'เปิดหนังสือไปหน้าสิบ',
      'ปั่นจักรยานรอบสวน',
    ],
    correctAnswer: 'พกร่มไปด้วยก่อนฝนตก',
    explanationTh: 'Umbrella แปลว่า ร่ม และ rains แปลว่า ฝนตก',
  },
  {
    id: 'pq-8',
    type: 'multiple-choice',
    worldId: 'travel',
    promptTh: 'ถ้าต้องการหาทิศเหนือขณะผจญภัย ควรใช้สิ่งใด?',
    promptEn: 'Which item always points toward the north?',
    options: ['Cake', 'Compass', 'Clock', 'Pillow'],
    correctAnswer: 'Compass',
    explanationTh: 'Compass แปลว่า เข็มทิศ ช่วยบอกทิศทางในการเดินทาง',
  },
];
