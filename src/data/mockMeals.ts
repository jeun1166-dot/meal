import { MealData, DishDetail } from "../types";
import { getWeekDates, formatDateKey, getKoreanDayOfWeek } from "../utils/dateUtils";

// A function to generate dynamic meal mock data for the current week (Mon-Fri)
export function generateWeeklyMockMeals(referenceDate: Date): MealData[] {
  const weekDates = getWeekDates(referenceDate); // Dynamic 5 dates for Mon-Fri
  
  const monday = weekDates[0];
  const tuesday = weekDates[1];
  const wednesday = weekDates[2];
  const thursday = weekDates[3];
  const friday = weekDates[4];

  // Helper to create date format string for display "5월 15일" (without year and without dayOfWeek)
  const getSimpleDateStr = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일`;

  const mondayMealDetails: { lunch: DishDetail[]; dinner: DishDetail[] } = {
    lunch: [
      { name: "혼합잡곡밥", kcal: 300, carbs: 65, protein: 6, fat: 1, category: "밥류", allergens: [], icon: "rice_bowl" },
      { name: "돈육김치찌개", kcal: 220, carbs: 12, protein: 14, fat: 12, category: "국/찌개", allergens: ["돼지고기", "대두"], icon: "soup_kitchen" },
      { name: "수제함박스테이크", kcal: 250, carbs: 15, protein: 18, fat: 15, category: "반찬", allergens: ["돼지고기", "쇠고기", "밀", "대두"], icon: "restaurant" },
      { name: "숙주미나리무침", kcal: 45, carbs: 6, protein: 2, fat: 1, category: "반찬", allergens: [], icon: "eco" },
      { name: "깍두기, 콘드레싱", kcal: 35, carbs: 7, protein: 0, fat: 3, category: "디저트", allergens: ["우유"], icon: "nutrition" }
    ],
    dinner: [
      { name: "참치마요덮밥", kcal: 420, carbs: 70, protein: 15, fat: 10, category: "밥류", allergens: ["난류", "대두", "밀"], icon: "lunch_dining" },
      { name: "미니우동", kcal: 180, carbs: 32, protein: 4, fat: 2, category: "국/찌개", allergens: ["밀", "대두"], icon: "ramen_dining" },
      { name: "단무지무침, 배추김치", kcal: 30, carbs: 5, protein: 1, fat: 0, category: "반찬", allergens: [], icon: "restaurant_menu" },
      { name: "요구르트", kcal: 90, carbs: 18, protein: 1, fat: 0, category: "디저트", allergens: ["우유"], icon: "icecream" }
    ]
  };

  const tuesdayMealDetails: { lunch: DishDetail[]; dinner: DishDetail[] } = {
    lunch: [
      { name: "친환경현미밥", kcal: 290, carbs: 60, protein: 6, fat: 1, category: "밥류", allergens: [], icon: "rice_bowl" },
      { name: "쇠고기미역국", kcal: 180, carbs: 8, protein: 12, fat: 8, category: "국/찌개", allergens: ["쇠고기", "대두"], icon: "soup_kitchen" },
      { name: "치즈돈까스", kcal: 310, carbs: 25, protein: 18, fat: 18, category: "반찬", allergens: ["돼지고기", "우유", "밀", "대두"], icon: "restaurant" },
      { name: "숙주미나리무침", kcal: 40, carbs: 5, protein: 2, fat: 1, category: "반찬", allergens: [], icon: "eco" },
      { name: "배추김치", kcal: 25, carbs: 4, protein: 1, fat: 0, category: "반찬", allergens: [], icon: "nutrition" }
    ],
    dinner: [
      { name: "참치마요덮밥", kcal: 420, carbs: 70, protein: 15, fat: 10, category: "밥류", allergens: ["난류", "대두", "밀"], icon: "lunch_dining" },
      { name: "유부장국", kcal: 100, carbs: 8, protein: 4, fat: 5, category: "국/찌개", allergens: ["대두"], icon: "soup_kitchen" },
      { name: "매콤떡볶이", kcal: 140, carbs: 30, protein: 3, fat: 1, category: "반찬", allergens: ["밀"], icon: "restaurant_menu" },
      { name: "깍두기", kcal: 20, carbs: 4, protein: 0, fat: 0, category: "반찬", allergens: [], icon: "nutrition" },
      { name: "요구르트", kcal: 45, carbs: 10, protein: 0, fat: 0, category: "디저트", allergens: ["우유"], icon: "icecream" }
    ]
  };

  const wednesdayMealDetails: { lunch: DishDetail[]; dinner: DishDetail[] } = {
    lunch: [
      { name: "날치알김치볶음밥", kcal: 340, carbs: 68, protein: 8, fat: 4, category: "밥류", allergens: ["난류", "대두", "밀"], icon: "rice_bowl" },
      { name: "팽이버섯맑은국", kcal: 90, carbs: 6, protein: 4, fat: 3, category: "국/찌개", allergens: ["대두"], icon: "soup_kitchen" },
      { name: "매콤돈육강정", kcal: 290, carbs: 22, protein: 15, fat: 14, category: "반찬", allergens: ["돼지고기", "밀", "대두"], icon: "restaurant" },
      { name: "양배추참깨참나물", kcal: 60, carbs: 8, protein: 2, fat: 3, category: "반찬", allergens: ["대두"], icon: "eco" },
      { name: "수박 한 조각", kcal: 60, carbs: 14, protein: 1, fat: 0, category: "디저트", allergens: [], icon: "nutrition" }
    ],
    dinner: [
      { name: "베이컨치즈필라프", kcal: 410, carbs: 66, protein: 14, fat: 11, category: "밥류", allergens: ["돼지고기", "우유", "대두", "밀"], icon: "lunch_dining" },
      { name: "꼬치어묵국", kcal: 160, carbs: 15, protein: 8, fat: 4, category: "국/찌개", allergens: ["밀", "대두"], icon: "soup_kitchen" },
      { name: "모둠야채무침", kcal: 40, carbs: 6, protein: 1, fat: 1, category: "반찬", allergens: [], icon: "eco" },
      { name: "배추김치", kcal: 20, carbs: 4, protein: 1, fat: 0, category: "반찬", allergens: [], icon: "nutrition" },
      { name: "청포도에이드", kcal: 90, carbs: 22, protein: 0, fat: 0, category: "디저트", allergens: [], icon: "icecream" }
    ]
  };

  const thursdayMealDetails: { lunch: DishDetail[]; dinner: DishDetail[] } = {
    lunch: [
      { name: "오곡밥", kcal: 310, carbs: 68, protein: 7, fat: 1, category: "밥류", allergens: [], icon: "rice_bowl" },
      { name: "부대찌개", kcal: 240, carbs: 14, protein: 14, fat: 12, category: "국/찌개", allergens: ["돼지고기", "대두", "밀"], icon: "soup_kitchen" },
      { name: "가라아게&칠리소스", kcal: 220, carbs: 12, protein: 16, fat: 11, category: "반찬", allergens: ["닭고기", "밀", "대두"], icon: "restaurant" },
      { name: "꽃맛살오이무침", kcal: 50, carbs: 6, protein: 2, fat: 2, category: "반찬", allergens: ["게", "밀"], icon: "eco" },
      { name: "총각김치", kcal: 25, carbs: 5, protein: 1, fat: 0, category: "반찬", allergens: [], icon: "nutrition" }
    ],
    dinner: [
      { name: "전통비빔밥", kcal: 380, carbs: 68, protein: 12, fat: 7, category: "밥류", allergens: ["난류", "대두", "밀", "쇠고기"], icon: "lunch_dining" },
      { name: "소고기무국", kcal: 130, carbs: 6, protein: 10, fat: 6, category: "국/찌개", allergens: ["쇠고기", "대두"], icon: "soup_kitchen" },
      { name: "갈비참만두", kcal: 180, carbs: 24, protein: 6, fat: 6, category: "반찬", allergens: ["돼지고기", "밀", "대두"], icon: "restaurant_menu" },
      { name: "배추김치", kcal: 20, carbs: 4, protein: 1, fat: 0, category: "반찬", allergens: [], icon: "nutrition" },
      { name: "포도한송이", kcal: 50, carbs: 12, protein: 0, fat: 0, category: "디저트", allergens: [], icon: "icecream" }
    ]
  };

  const fridayMealDetails: { lunch: DishDetail[]; dinner: DishDetail[] } = {
    lunch: [
      { name: "뿌리채소영양밥", kcal: 320, carbs: 69, protein: 6, fat: 1, category: "밥류", allergens: ["대두", "밀"], icon: "rice_bowl" },
      { name: "조개맑은탕", kcal: 110, carbs: 6, protein: 10, fat: 2, category: "국/찌개", allergens: ["조개류"], icon: "soup_kitchen" },
      { name: "춘천닭갈비", kcal: 260, carbs: 15, protein: 18, fat: 12, category: "반찬", allergens: ["닭고기", "대두", "밀"], icon: "restaurant" },
      { name: "도토리묵야채무침", kcal: 60, carbs: 8, protein: 1, fat: 3, category: "반찬", allergens: ["대두", "밀"], icon: "eco" },
      { name: "배추김치", kcal: 20, carbs: 4, protein: 1, fat: 0, category: "반찬", allergens: [], icon: "nutrition" }
    ],
    dinner: [
      { name: "해물볶음우동", kcal: 430, carbs: 75, protein: 14, fat: 8, category: "밥류", allergens: ["오징어", "새우", "밀", "대두"], icon: "ramen_dining" },
      { name: "가쓰오장국", kcal: 70, carbs: 5, protein: 2, fat: 2, category: "국/찌개", allergens: ["대두"], icon: "soup_kitchen" },
      { name: "촉촉야채고로케", kcal: 150, carbs: 20, protein: 3, fat: 6, category: "반찬", allergens: ["밀", "대두"], icon: "restaurant_menu" },
      { name: "단무지", kcal: 15, carbs: 3, protein: 0, fat: 0, category: "반찬", allergens: [], icon: "nutrition" },
      { name: "파인애플", kcal: 55, carbs: 13, protein: 0, fat: 0, category: "디저트", allergens: [], icon: "icecream" }
    ]
  };

  const createMealData = (
    dateObj: Date,
    mealType: "중식" | "석식",
    title: string,
    details: DishDetail[],
    imageUrl: string,
    description: string
  ): MealData => {
    const totalKcal = details.reduce((sum, item) => sum + item.kcal, 0);
    const sumCarbs = details.reduce((sum, item) => sum + item.carbs, 0);
    const sumProtein = details.reduce((sum, item) => sum + item.protein, 0);
    const sumFat = details.reduce((sum, item) => sum + item.fat, 0);

    // Allergies can be merged from all dishDetails
    const uniqueAllergens = Array.from(
      new Set(details.flatMap(item => item.allergens))
    );

    return {
      id: `${formatDateKey(dateObj)}-${mealType === "중식" ? "L" : "D"}`,
      schoolName: "씨마스고등학교",
      date: dateObj,
      dateKey: formatDateKey(dateObj),
      dayOfWeek: getKoreanDayOfWeek(dateObj),
      mealType: mealType,
      title: title,
      dishes: details.map(item => item.name),
      dishDetails: details,
      totalCalories: totalKcal,
      nutrition: {
        kcal: totalKcal,
        carbs: sumCarbs,
        protein: sumProtein,
        fat: sumFat
      },
      allergens: uniqueAllergens,
      imageUrl: imageUrl,
      description: description
    };
  };

  return [
    // Monday
    createMealData(
      monday,
      "중식",
      "수제함박스테이크 정식",
      mondayMealDetails.lunch,
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop",
      "고소한 수제 함박스테이크와 깊은 맛의 돈육김치찌개"
    ),
    createMealData(
      monday,
      "석식",
      "참치마요덮밥 세트",
      mondayMealDetails.dinner,
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop",
      "고소한 마요네즈와 담백한 참치 덮밥, 쫄깃한 미니우동"
    ),

    // Tuesday
    createMealData(
      tuesday,
      "중식",
      "치즈돈까스 정식",
      tuesdayMealDetails.lunch,
      "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop",
      "고소한 모짜렐라 치즈가 가득 들어간 부드러운 치즈돈까스"
    ),
    createMealData(
      tuesday,
      "석식",
      "참치마요 유부장국 세트",
      tuesdayMealDetails.dinner,
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop",
      "따뜻한 유부장국과 고소한 참치마요 콤보"
    ),

    // Wednesday
    createMealData(
      wednesday,
      "중식",
      "매콤돈육강정 덮밥",
      wednesdayMealDetails.lunch,
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop",
      "바삭하게 튀겨 매콤달콤한 소스에 버무린 돈육강정과 날치알김치볶음밥"
    ),
    createMealData(
      wednesday,
      "석식",
      "베이컨치즈 어묵세트",
      wednesdayMealDetails.dinner,
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop",
      "은은한 스모크향 베이컨과 진한 치즈의 풍미, 가득 담긴 꼬치어묵"
    ),

    // Thursday
    createMealData(
      thursday,
      "중식",
      "칠리소스 치킨 가라아게",
      thursdayMealDetails.lunch,
      "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=600&auto=format&fit=crop",
      "매콤새콤한 칠리소스 치킨 가라아게와 구수한 부대찌개"
    ),
    createMealData(
      thursday,
      "석식",
      "전통 비빔밥 만두세트",
      thursdayMealDetails.dinner,
      "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600&auto=format&fit=crop",
      "향긋한 비빔밥과 달콤 쫄깃한 갈비참만두"
    ),

    // Friday
    createMealData(
      friday,
      "중식",
      "춘천 닭갈비 정식",
      fridayMealDetails.lunch,
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop",
      "매콤하고 입맛을 돋우는 춘천 닭갈비와 뿌리채소영양밥"
    ),
    createMealData(
      friday,
      "석식",
      "해물볶음우동 세트",
      fridayMealDetails.dinner,
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&auto=format&fit=crop",
      "풍부한 가쓰오부시와 해물이 들어간 볶음우동, 야채고로케"
    )
  ];
}
