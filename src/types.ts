export interface Nutrition {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DishDetail {
  name: string;
  kcal: number;
  carbs: number;
  protein: number;
  fat: number;
  category: "밥류" | "국/찌개" | "반찬" | "디저트";
  allergens: string[];
  icon: string;
}

export interface MealData {
  id: string;
  schoolName: string;
  date: Date;
  dateKey: string; // YYYYMMDD
  dayOfWeek: string; // 월, 화, 수, 목, 금, 토, 일
  mealType: "중식" | "석식";
  title: string;
  dishes: string[];
  dishDetails: DishDetail[];
  totalCalories: number;
  nutrition: Nutrition;
  allergens: string[];
  imageUrl?: string; // 히어로 이미지용
  description?: string; // 히어로 부가설명용
}

export interface StudentProfile {
  name: string;
  grade: number;
  classRoom: number;
  number: number;
  avatarUrl: string;
  allergies: string[];
  alarmEnabled: boolean;
  allergyAlarmEnabled: boolean;
}

