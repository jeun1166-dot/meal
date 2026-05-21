import { useState, useEffect, useMemo } from "react";
import {
  Utensils,
  Bell,
  Calendar,
  Calculator,
  User,
  Settings,
  Check,
  Plus,
  X,
  Heart,
  ChevronRight,
  GraduationCap,
  AlertTriangle,
  Sparkles,
  Search,
  BookOpen,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MealData, DishDetail, StudentProfile } from "./types";
import {
  getTodayKST,
  formatKoreanDate,
  formatDateKey,
  getWeekDates,
  getWeekOfMonth,
  getDefaultSelectedDate,
  getKoreanDayOfWeek
} from "./utils/dateUtils";
import { generateWeeklyMockMeals } from "./data/mockMeals";

export default function App() {
  // 1. Core State
  const [today, setToday] = useState<Date>(() => getTodayKST());
  const [selectedDate, setSelectedDate] = useState<Date>(() => getDefaultSelectedDate(getTodayKST()));
  const [tab, setTab] = useState<"home" | "calendar" | "nutrition" | "profile">("home");
  
  // Weekly meals mock database based on the dynamic KST dates
  const weeklyMeals = useMemo(() => generateWeeklyMockMeals(today), [today]);

  // Profile data
  const [profile, setProfile] = useState<StudentProfile>({
    name: "김학생",
    grade: 2,
    classRoom: 3,
    number: 15,
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDMPVK31lR829qIKPvE-9SNliFmIAjsrIgJyIL2ev7J5B9EqRPeROrhyuK6YPAVEGVl2eRgkL-Tc_rhILTNFjdmqXUiohbBKBUHSbY7HnmE3rFGpK4J8HIBxXzKZx4z1T1Qj5qhxBrWz2R2OOrXIakojuB3ldrZxTHqCrmRGRiF7eY-EXkzT8d6CIpJd0isTAarcTmzXHgbcTKWl1DOy7-zaH6ta6whOj2JC-ZmP2Z7Fai7_O_htfLaIukyR_weJpcw-hJ3pmcAHYE",
    allergies: ["우유", "땅콩"],
    alarmEnabled: true,
    allergyAlarmEnabled: true
  });

  // Global switch for Allergy filtering
  const [allergyFiltered, setAllergyFiltered] = useState<boolean>(true);

  // States for sub-features
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [allergyModalOpen, setAllergyModalOpen] = useState<boolean>(false);
  const [favoriteMeals, setFavoriteMeals] = useState<string[]>([]); // active card favorite toggle
  const [nutritionModalMeal, setNutritionModalMeal] = useState<MealData | null>(null);

  // 2. Nutrition Calculator specific states
  const [nutritionCategory, setNutritionCategory] = useState<"전체" | "밥류" | "국/찌개" | "반찬" | "디저트">("전체");
  
  // Track selected dishes for calculator. Initialized below when selectedDate updates
  const [selectedDishes, setSelectedDishes] = useState<string[]>([]);

  // Show Toast messaging helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Determine today's day type (weekend vs weekday)
  const isTodayWeekend = useMemo(() => {
    const day = today.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
  }, [today]);

  // Get current displayed date for home screen (if weekend, apply Strategy B -> show Monday's meal)
  const homeDisplayDate = useMemo(() => {
    if (isTodayWeekend) {
      return getDefaultSelectedDate(today); // Returns next Monday
    }
    return today;
  }, [today, isTodayWeekend]);

  // Extract meals specifically for the Home view
  const homeMeals = useMemo(() => {
    const key = formatDateKey(homeDisplayDate);
    return weeklyMeals.filter(m => m.dateKey === key);
  }, [weeklyMeals, homeDisplayDate]);

  const homeHeroMeal = useMemo(() => {
    // Return Lunch as hero or default to first
    return homeMeals.find(m => m.mealType === "중식") || homeMeals[0];
  }, [homeMeals]);

  // Fetch meals on the currently chosen calendar/selected date index
  const activeCalendarMeals = useMemo(() => {
    const key = formatDateKey(selectedDate);
    return weeklyMeals.filter(m => m.dateKey === key);
  }, [weeklyMeals, selectedDate]);

  // Get active menu for nutrition tab (Defaults to selected date's lunch)
  const nutritionMeal = useMemo(() => {
    const key = formatDateKey(selectedDate);
    return weeklyMeals.find(m => m.dateKey === key && m.mealType === "중식") || weeklyMeals.find(m => m.dateKey === key);
  }, [weeklyMeals, selectedDate]);

  // Sync selected dishes whenever the chosen nutrition meal shifts
  useEffect(() => {
    if (nutritionMeal) {
      setSelectedDishes(nutritionMeal.dishDetails.map(d => d.name));
    } else {
      setSelectedDishes([]);
    }
  }, [nutritionMeal]);

  // Allergies available to add
  const ALL_ALLERGENS = ["우유", "땅콩", "대두", "밀", "쇠고기", "돼지고기", "닭고기", "난류", "조개류", "토마토", "오징어", "새우", "게"];

  // Toggle single food item favorite on cards
  const toggleFavorite = (mealId: string) => {
    setFavoriteMeals(prev => {
      const isFav = prev.includes(mealId);
      if (isFav) {
        showToast("관심 식단에서 해제되었습니다.");
        return prev.filter(id => id !== mealId);
      } else {
        showToast("관심 식단에 추가되었습니다! ⭐");
        return [...prev, mealId];
      }
    });
  };

  // Check if allergy exists in user profile
  const hasUserAllergy = (dishAllergies: string[]) => {
    return dishAllergies.some(a => profile.allergies.includes(a));
  };

  // Calculate live cumulative metrics for active selection in the Nutrition tab
  const calculatedNutrition = useMemo(() => {
    if (!nutritionMeal) return { kcal: 0, carbs: 0, protein: 0, fat: 0, percent: 0 };
    const checkedItems = nutritionMeal.dishDetails.filter(d => selectedDishes.includes(d.name));
    
    const kcal = checkedItems.reduce((acc, current) => acc + current.kcal, 0);
    const carbs = checkedItems.reduce((acc, current) => acc + current.carbs, 0);
    const protein = checkedItems.reduce((acc, current) => acc + current.protein, 0);
    const fat = checkedItems.reduce((acc, current) => acc + current.fat, 0);
    
    // Average daily recommended intake for high school students is ~2100kcal. Let's make lunch quota ~845kcal to 1000kcal target.
    const percent = Math.min(100, Math.round((kcal / 845) * 100));

    return { kcal, carbs, protein, fat, percent };
  }, [nutritionMeal, selectedDishes]);

  // Format footer strings or stats
  const activeWeekDates = useMemo(() => {
    return getWeekDates(selectedDate);
  }, [selectedDate]);

  return (
    <div className="bg-background min-h-screen text-on-background font-sans pb-32 flex flex-col items-center">
      
      {/* Dynamic Toast Alerts */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 16, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 z-50 bg-secondary text-white px-5 py-3 rounded-full text-label-lg shadow-lg flex items-center gap-2 border border-secondary-container/20"
          >
            <Sparkles className="w-4 h-4 text-primary-fixed" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Header */}
      <header className="bg-background/95 backdrop-blur-md flex justify-between items-center px-5 py-4 w-full max-w-[480px] sticky top-0 z-40 border-b border-surface-container shadow-sm">
        <div className="flex items-center gap-2">
          <Utensils className="w-6 h-6 text-primary" />
          <h1 className="font-headline-sm text-headline-sm text-primary font-gmarket">
            씨마스고등학교 급식
          </h1>
        </div>
        <button 
          onClick={() => {
            if (tab === "profile") {
              showToast("설정 메뉴로 이동합니다.");
            } else {
              setTab("profile");
              showToast("맞춤 설정을 확인해 보세요!");
            }
          }}
          className="transition-transform duration-200 active:scale-95 hover:opacity-80 p-1.5 rounded-full hover:bg-surface-container"
        >
          {tab === "profile" ? (
            <Settings className="w-6 h-6 text-on-surface-variant" />
          ) : (
            <div className="relative">
              <Bell className="w-6 h-6 text-on-surface-variant" />
              {profile.alarmEnabled && (
                <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-primary rounded-full ring-2 ring-background"></span>
              )}
            </div>
          )}
        </button>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-[480px] px-5 pt-4 space-y-6 flex-1">
        
        {/* TAB 1: HOME */}
        {tab === "home" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Weekend Strategy Badge & Header Info */}
            <div className="flex justify-between items-end">
              <div>
                <p className="font-label-md text-label-md text-primary mb-1">오늘의 식단</p>
                <div className="flex items-center gap-2">
                  <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-gmarket">
                    {formatKoreanDate(homeDisplayDate)}
                  </h2>
                  {isTodayWeekend && (
                    <span className="bg-tertiary-fixed text-on-tertiary-fixed-variant border border-tertiary-container/10 px-2.5 py-0.5 rounded-full text-xs font-bold font-gmarket flex items-center gap-1 shrink-0">
                      <Sparkles className="w-3 h-3 text-secondary" />
                      다음 급식일
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 bg-surface-container-low px-3 py-1 rounded-full text-secondary font-semibold text-xs border border-surface-container">
                <Calendar className="w-3.5 h-3.5" />
                <span>{homeDisplayDate.getFullYear()}.{String(homeDisplayDate.getMonth() + 1).padStart(2, "0")}</span>
              </div>
            </div>

            {/* Strategy B weekend banner if applicable */}
            {isTodayWeekend && (
              <div className="bg-surface-container-low border border-outline-variant/30 rounded-2xl p-4 flex gap-3 text-sm text-on-surface-variant">
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-on-surface">오늘은 즐거운 주말입니다! 🎉</p>
                  <p className="text-xs text-on-surface-variant/80 mt-0.5">
                    가장 가까운 급식일인 다음 주 월요일 식단표를 미리 표시해 드립니다.
                  </p>
                </div>
              </div>
            )}

            {/* Hero Card: Today's Featured Dish */}
            {homeHeroMeal && (
              <div className="bg-surface-container-lowest rounded-[24px] overflow-hidden custom-card-shadow border border-[#EEF0EA] transition-all duration-300 hover:shadow-md">
                <div className="relative h-56 w-full">
                  <img
                    alt={homeHeroMeal.title}
                    src={homeHeroMeal.imageUrl}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-primary text-white text-xs px-3 py-1.5 rounded-full font-bold shadow-md bg-opacity-95 backdrop-blur-sm flex items-center gap-1">
                    <Sparkles className="w-3 h-3 animate-pulse" />
                    오늘의 추천급식
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs text-on-surface-variant/70 font-medium">
                        {formatKoreanDate(homeHeroMeal.date)}
                      </p>
                      <h3 className="font-headline-md text-headline-md text-on-surface font-gmarket mt-0.5">
                        {homeHeroMeal.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => toggleFavorite(homeHeroMeal.id)}
                      className="p-2 rounded-full hover:bg-surface-container transition-all active:scale-90"
                    >
                      <Heart
                        className={`w-6 h-6 transition-all ${
                          favoriteMeals.includes(homeHeroMeal.id)
                            ? "fill-error text-error scale-110"
                            : "text-outline-variant"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full font-bold text-xs flex items-center gap-1">
                      🔥 {homeHeroMeal.totalCalories} kcal
                    </span>
                    <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-1">
                      {homeHeroMeal.description}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Allergy Filtering Toggle */}
            <div className="flex items-center justify-between bg-surface-container-low p-4 rounded-2xl border border-surface-container shadow-inner">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-primary" />
                <span className="font-label-lg text-label-lg text-on-surface-variant">
                  알레르기 필터 적용
                </span>
                {profile.allergies.length > 0 && (
                  <span className="text-[10px] bg-secondary-container text-on-secondary-container px-1.5 py-0.5 rounded-full">
                    {profile.allergies.length}개 활성
                  </span>
                )}
              </div>
              <button
                onClick={() => {
                  setAllergyFiltered(!allergyFiltered);
                  showToast(
                    allergyFiltered
                      ? "알레르기 필터가 해제되었습니다."
                      : "내 알레르기 성분이 필터링됩니다! ⚠️"
                  );
                }}
                className={`w-12 h-6 rounded-full p-1 transition-all duration-300 relative ${
                  allergyFiltered ? "bg-primary" : "bg-outline-variant"
                }`}
              >
                <div
                  className={`w-4 h-4 bg-white rounded-full transition-all duration-300 transform shadow-sm ${
                    allergyFiltered ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Detailed Lunch & Dinner Section */}
            <div className="space-y-6">
              {homeMeals.map(meal => {
                const isFavorite = favoriteMeals.includes(meal.id);
                const hasAllergyAlert = allergyFiltered && hasUserAllergy(meal.allergens);
                
                return (
                  <section
                    key={meal.id}
                    className="bg-surface-container-lowest rounded-[24px] overflow-hidden custom-card-shadow border border-surface-container"
                  >
                    {/* Meal Title Header */}
                    <div
                      className={`px-5 py-4 flex justify-between items-center text-white ${
                        meal.mealType === "중식" ? "bg-primary" : "bg-secondary"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {meal.mealType === "중식" ? (
                          <Sparkles className="w-5 h-5" />
                        ) : (
                          <Sparkles className="w-5 h-5 opacity-80" />
                        )}
                        <h3 className="font-headline-sm text-headline-sm font-gmarket">
                          {meal.mealType}
                        </h3>
                        {hasAllergyAlert && (
                          <span className="bg-error text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                            ⚠️ 알레르기 주의
                          </span>
                        )}
                      </div>
                      <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full font-bold text-xs">
                        {meal.totalCalories} kcal
                      </span>
                    </div>

                    {/* Meal Body */}
                    <div className="p-5 space-y-4">
                      <ul className="space-y-2">
                        {meal.dishDetails.map((dish, idx) => {
                          const dishAllergyMatched = allergyFiltered && hasUserAllergy(dish.allergens);
                          
                          return (
                            <li
                              key={idx}
                              className={`flex items-center justify-between py-1.5 border-b border-surface-container-low last:border-0 transition-opacity ${
                                dishAllergyMatched ? "opacity-40 line-through text-red-600" : ""
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="w-2 h-2 rounded-full bg-secondary shrink-0"></span>
                                <span className="font-body-md text-body-md text-on-surface">
                                  {dish.name}
                                </span>
                              </div>
                              {dishAllergyMatched && (
                                <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold">
                                  {dish.allergens.filter(a => profile.allergies.includes(a)).join(", ")} 포함
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>

                      {/* Nutrient Badges / Tags */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {meal.allergens.map((allergen, tagIdx) => {
                          const isWarning = profile.allergies.includes(allergen);
                          return (
                            <span
                              key={tagIdx}
                              className={`px-3 py-1 rounded-full font-semibold text-xs flex items-center gap-1 ${
                                isWarning && allergyFiltered
                                  ? "bg-red-100 text-red-700 border border-red-200"
                                  : "bg-tertiary-fixed text-on-tertiary-fixed-variant"
                              }`}
                            >
                              # {allergen}
                            </span>
                          );
                        })}
                      </div>

                      {/* Achievement Progress Bar for nutrition */}
                      <div className="space-y-2 pt-3 border-t border-surface-variant">
                        <div className="flex justify-between items-center">
                          <span className="font-label-md text-label-md text-on-surface-variant">
                            단백질 권장량 달성도
                          </span>
                          <span className="font-label-lg text-label-lg text-primary">
                            {meal.mealType === "중식" ? "85%" : "60%"}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-1000 ${
                              meal.mealType === "중식"
                                ? "bg-primary w-[85%]"
                                : "bg-secondary w-[60%]"
                            }`}
                          ></div>
                        </div>
                      </div>

                      {/* Detail nutrition modal trigger */}
                      <button
                        onClick={() => setNutritionModalMeal(meal)}
                        className="w-full bg-surface-container-high hover:bg-surface-container text-on-surface text-center py-2.5 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-1 border border-outline/5 cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5 text-secondary" />
                        상세 영양정보 보기
                      </button>
                    </div>
                  </section>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* TAB 2: CALENDAR (WEEKLY FEED) */}
        {tab === "calendar" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Header info bar */}
            <div className="flex justify-between items-end">
              <div>
                <p className="font-label-md text-label-md text-primary mb-1 font-gmarket">주간 식단표</p>
                <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-gmarket">
                  {getWeekOfMonth(selectedDate).text}
                </h2>
              </div>
              <div className="flex items-center gap-1 bg-surface-container-low px-3 py-1 rounded-full text-secondary font-semibold text-xs border border-surface-container shadow-sm">
                <Calendar className="w-3.5 h-3.5" />
                <span>{selectedDate.getFullYear()}.{String(selectedDate.getMonth() + 1).padStart(2, "0")}</span>
              </div>
            </div>

            {/* Weekly Days Bar (Dynamic dates calculated based on the selectedDate week) */}
            <div className="flex justify-between items-center bg-surface-container-lowest p-3 rounded-[24px] shadow-sm border border-[#EEF0EA] overflow-x-auto no-scrollbar gap-2">
              {activeWeekDates.map((dObj, index) => {
                const dayLabel = getKoreanDayOfWeek(dObj);
                const isSelected = formatDateKey(dObj) === formatDateKey(selectedDate);
                const isItemToday = formatDateKey(dObj) === formatDateKey(today);

                return (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedDate(dObj);
                      showToast(`${dObj.getMonth() + 1}월 ${dObj.getDate()}일 식단을 탐색합니다.`);
                    }}
                    className={`flex flex-col items-center gap-2 py-3 px-4 rounded-[18px] transition-all shrink-0 min-w-[64px] ${
                      isSelected
                        ? "bg-primary text-white shadow-md scale-105"
                        : "text-on-surface-variant hover:bg-surface-container-low"
                    }`}
                  >
                    <span className="text-xs font-bold flex items-center gap-0.5">
                      {dayLabel}
                      {isItemToday && <span className="w-1 h-1 bg-tertiary rounded-full inline-block"></span>}
                    </span>
                    <span className="font-headline-sm text-headline-sm leading-none">
                      {dObj.getDate()}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Allergy Filtering Warning / Helper Banner */}
            <div className="flex justify-between items-center bg-surface-container-lowest p-4 rounded-xl border border-surface-container text-xs text-on-surface-variant">
              <span>알레르기 성분 자동 필터링 중</span>
              <button
                onClick={() => setTab("profile")}
                className="text-primary font-bold hover:underline flex items-center gap-0.5"
              >
                조정하기 <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            {/* Selected Date Meals list */}
            <div className="space-y-6">
              {activeCalendarMeals.length === 0 ? (
                <div className="text-center py-12 bg-surface-container-low rounded-3xl border border-dashed border-outline-variant/50">
                  <Utensils className="w-12 h-12 text-outline-variant mx-auto mb-3" />
                  <p className="text-on-surface font-semibold">데이터가 없습니다.</p>
                  <p className="text-xs text-on-surface-variant mt-1">
                    선택한 날짜 범주의 학사 식단을 찾을 수 없습니다.
                  </p>
                </div>
              ) : (
                activeCalendarMeals.map(meal => {
                  const hasAllergyWarning = allergyFiltered && hasUserAllergy(meal.allergens);
                  
                  return (
                    <div
                      key={meal.id}
                      className="bg-surface-container-lowest rounded-[24px] overflow-hidden custom-card-shadow border border-surface-container"
                    >
                      <div
                        className={`px-5 py-4 flex justify-between items-center text-white ${
                          meal.mealType === "중식" ? "bg-primary" : "bg-secondary"
                        }`}
                      >
                        <span className="font-headline-sm text-headline-sm font-gmarket">
                          {meal.mealType}
                        </span>
                        <div className="flex items-center gap-2">
                          {hasAllergyWarning && (
                            <span className="bg-error text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                              ⚠️ 주의
                            </span>
                          )}
                          <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full font-bold text-xs">
                            {meal.totalCalories} kcal
                          </span>
                        </div>
                      </div>
                      <div className="p-5">
                        <ul className="space-y-2 mb-4">
                          {meal.dishDetails.map((dish, dIdx) => {
                            const isAllergic = allergyFiltered && hasUserAllergy(dish.allergens);
                            return (
                              <li
                                key={dIdx}
                                className={`flex items-center justify-between py-1.5 border-b border-surface-container-low last:border-0 ${
                                  isAllergic ? "opacity-30 line-through text-red-600" : ""
                                }`}
                              >
                                <span className="font-body-md text-body-md text-on-surface">
                                  {dish.name}
                                </span>
                                {isAllergic && (
                                  <span className="text-[9px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
                                    {dish.allergens.filter(a => profile.allergies.includes(a)).join(", ")}
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-surface-variant">
                          {meal.allergens.map((alg, index) => {
                            const isBad = profile.allergies.includes(alg);
                            return (
                              <span
                                key={index}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  isBad && allergyFiltered
                                    ? "bg-red-50 text-red-600 border border-red-100"
                                    : "bg-surface-container-high text-on-surface-variant"
                                }`}
                              >
                                {alg}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Cumulative Daily Nutrition Summary Bento */}
            {activeCalendarMeals.length > 0 && (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface-container p-5 rounded-[24px] border border-surface-container-high">
                  <p className="text-xs text-on-surface-variant font-medium mb-1">
                    오늘의 총 칼로리
                  </p>
                  <p className="font-headline-md text-headline-md text-on-surface">
                    {activeCalendarMeals.reduce((acc, c) => acc + c.totalCalories, 0)}{" "}
                    <span className="text-sm text-on-surface-variant font-medium">kcal</span>
                  </p>
                </div>
                <div className="bg-tertiary-fixed-dim p-5 rounded-[24px] border border-[#E9DFD8]">
                  <p className="text-xs text-on-tertiary-fixed-variant font-medium mb-1">
                    식재료 알레르기 수
                  </p>
                  <p className="font-headline-md text-headline-md text-on-tertiary-fixed font-gmarket">
                    {Array.from(new Set(activeCalendarMeals.flatMap(m => m.allergens))).length}{" "}
                    <span className="text-xs text-on-tertiary-fixed-variant font-medium">개 품목</span>
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 3: NUTRITION CALCULATOR */}
        {tab === "nutrition" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Header info bar */}
            <div>
              <p className="font-label-md text-label-md text-primary mb-1">실시간 영양소 분석기</p>
              <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-gmarket">
                {formatKoreanDate(selectedDate)}의 급식 계산
              </h2>
            </div>

            {/* Nutrition Bento Board */}
            <section className="bg-surface-container-lowest rounded-[24px] p-5 custom-card-shadow border border-surface-container">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-primary px-3 py-1 bg-secondary-container rounded-full">
                  오늘의 선택 영양
                </span>
                <span className="font-headline-sm text-headline-sm text-primary">
                  {calculatedNutrition.kcal}{" "}
                  <span className="text-xs text-on-surface-variant font-medium">kcal</span>
                </span>
              </div>

              {/* Carbohydrate, Protein, Fat details */}
              <div className="grid grid-cols-3 gap-2.5 mb-4">
                <div className="flex flex-col items-center bg-background rounded-2xl p-3 border border-surface-container shadow-sm">
                  <span className="text-[11px] text-on-surface-variant/85">단백질</span>
                  <span className="font-headline-sm text-headline-sm text-on-surface font-gmarket mt-0.5">
                    {calculatedNutrition.protein}g
                  </span>
                </div>
                <div className="flex flex-col items-center bg-background rounded-2xl p-3 border border-surface-container shadow-sm">
                  <span className="text-[11px] text-on-surface-variant/85">탄수화물</span>
                  <span className="font-headline-sm text-headline-sm text-on-surface font-gmarket mt-0.5">
                    {calculatedNutrition.carbs}g
                  </span>
                </div>
                <div className="flex flex-col items-center bg-background rounded-2xl p-3 border border-surface-container shadow-sm">
                  <span className="text-[11px] text-on-surface-variant/85">지방</span>
                  <span className="font-headline-sm text-headline-sm text-on-surface font-gmarket mt-0.5">
                    {calculatedNutrition.fat}g
                  </span>
                </div>
              </div>

              {/* Recommended intake ratio bar */}
              <div className="space-y-2">
                <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-300"
                    style={{ width: `${calculatedNutrition.percent}%` }}
                  ></div>
                </div>
                <p className="text-xs text-on-surface-variant text-center">
                  한 끼 권장 섭취 타깃 칼로리의{" "}
                  <span className="text-primary font-bold">{calculatedNutrition.percent}%</span>를 담았습니다!
                </p>
              </div>
            </section>

            {/* Category Filter Chips */}
            <section className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {(["전체", "밥류", "국/찌개", "반찬", "디저트"] as const).map(cat => {
                const isActive = nutritionCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setNutritionCategory(cat)}
                    className={`shrink-0 px-4 py-2 text-xs font-bold rounded-full transition-all active:scale-95 ${
                      isActive
                        ? "bg-primary text-white shadow"
                        : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </section>

            {/* Interactive dishes list for selection */}
            {nutritionMeal ? (
              <section className="grid grid-cols-1 gap-3">
                {nutritionMeal.dishDetails
                  .filter(dish => nutritionCategory === "전체" || dish.category === nutritionCategory)
                  .map((dish, dIdx) => {
                    const isSelected = selectedDishes.includes(dish.name);
                    const isAllergic = allergyFiltered && hasUserAllergy(dish.allergens);

                    return (
                      <div
                        key={dIdx}
                        onClick={() => {
                          setSelectedDishes(prev => {
                            if (prev.includes(dish.name)) {
                              return prev.filter(name => name !== dish.name);
                            } else {
                              return [...prev, dish.name];
                            }
                          });
                        }}
                        className={`bg-surface-container-lowest border-2 rounded-[24px] p-4 flex justify-between items-center custom-card-shadow cursor-pointer transition-all active:scale-[0.98] ${
                          isSelected ? "border-primary" : "border-transparent hover:border-surface-container-high"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">
                            {dish.category === "밥류" && "🍚"}
                            {dish.category === "국/찌개" && "🍲"}
                            {dish.category === "반찬" && "🍢"}
                            {dish.category === "디저트" && "🍉"}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-label-lg text-on-surface">
                                {dish.name}
                              </h3>
                              {isAllergic && (
                                <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.2 rounded font-semibold">
                                  {dish.allergens.filter(a => profile.allergies.includes(a))[0]} 알레르기
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-on-surface-variant mt-0.5">
                              {dish.kcal} kcal • 탄수화물 {dish.carbs}g • 단백질 {dish.protein}g • 지방 {dish.fat}g
                            </p>
                          </div>
                        </div>

                        {/* Round Checkbox indicator */}
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
                            isSelected
                              ? "bg-primary border-primary text-white"
                              : "border-outline-variant text-transparent"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      </div>
                    );
                  })}
              </section>
            ) : (
              <div className="text-center py-12 bg-surface-container-low rounded-3xl">
                <p>오늘의 급식 데이터가 준비되지 않았습니다.</p>
              </div>
            )}

            {/* Calculations Save Action Button */}
            <button
              onClick={() => {
                showToast(`📊 ${calculatedNutrition.kcal} kcal 영양 분석 결과가 내 식단에 매핑되었습니다!`);
              }}
              className="w-full bg-primary text-white py-4 rounded-full font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.97] hover:bg-opacity-95 shadow-md text-sm cursor-pointer"
            >
              <Check className="w-4 h-4" />
              계산 결과 저장하기
            </button>
          </motion.div>
        )}

        {/* TAB 4: PROFILE & CUSTOM SETTINGS */}
        {tab === "profile" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Student Card Visual */}
            <section className="relative overflow-hidden rounded-[24px] p-6 bg-gradient-to-br from-surface-container-lowest to-secondary-container/30 custom-card-shadow border border-white/40 flex items-center justify-between">
              <div className="relative z-10 flex items-center gap-4">
                <div className="relative">
                  <img
                    alt={profile.name}
                    src={profile.avatarUrl}
                    className="w-20 h-20 rounded-full border-4 border-white object-cover shadow-sm bg-surface-container"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-primary text-white p-1 rounded-full shadow hover:scale-105 active:scale-95 transition-all">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="space-y-1">
                  <h2 className="font-headline-md text-headline-md text-on-surface font-gmarket">
                    {profile.name}
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {profile.grade}학년 {profile.classRoom}반 {profile.number}번
                  </p>
                </div>
              </div>
              <GraduationCap className="text-primary/10 w-16 h-16 absolute right-4 bottom-4 pointer-events-none" />
            </section>

            {/* Settings block */}
            <div className="space-y-4">
              <h3 className="font-label-lg text-label-lg text-on-surface-variant px-1">맞춤 설정</h3>
              
              {/* Allergy Toggle & Chips */}
              <div className="bg-surface-container-lowest rounded-[24px] p-5 custom-card-shadow space-y-4 border border-[#EEF0EA]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-secondary-container/50 p-2 rounded-xl">
                      <AlertTriangle className="w-5 h-5 text-secondary" />
                    </div>
                    <div>
                      <span className="block font-semibold text-sm text-on-surface">
                        알레르기 경고 알림
                      </span>
                      <p className="text-[11px] text-on-surface-variant/80">식단에 알레르기가 포함되면 경고합니다.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setProfile(p => ({ ...p, allergyAlarmEnabled: !p.allergyAlarmEnabled }));
                      showToast(
                        profile.allergyAlarmEnabled
                          ? "알레르기 경고 알림이 해제되었습니다."
                          : "알레르기 경고 알림이 켜졌습니다. 🔔"
                      );
                    }}
                    className={`w-11 h-6 rounded-full p-1 transition-all relative ${
                      profile.allergyAlarmEnabled ? "bg-primary" : "bg-outline-variant"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 bg-white rounded-full transition-all transform shadow-sm ${
                        profile.allergyAlarmEnabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {profile.allergies.map(alg => (
                    <span
                      key={alg}
                      className="px-3.5 py-1.5 bg-secondary-fixed text-on-secondary-fixed rounded-full text-xs font-bold border border-secondary-container shadow-sm flex items-center gap-1 hover:bg-red-100 hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer group"
                      onClick={() => {
                        setProfile(prev => ({
                          ...prev,
                          allergies: prev.allergies.filter(a => a !== alg)
                        }));
                        showToast(`${alg} 알레르기가 삭제되었습니다.`);
                      }}
                      title="클릭하여 삭제"
                    >
                      {alg}
                      <X className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 shrink-0" />
                    </span>
                  ))}
                  <button
                    onClick={() => {
                      setAllergyModalOpen(true);
                      showToast("알레르기 필터 품목을 선택하세요.");
                    }}
                    className="px-4 py-1.5 bg-surface-container-high hover:bg-surface-container text-on-surface-variant rounded-full text-xs font-semibold border border-outline/10 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-primary" />
                    추가
                  </button>
                </div>
              </div>

              {/* Breakfast Notification Toggle */}
              <div className="bg-surface-container-lowest rounded-[24px] p-5 custom-card-shadow border border-[#EEF0EA] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-secondary-container/50 p-2 rounded-xl">
                    <Bell className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <span className="block font-semibold text-sm text-on-surface">일일 식단 알림</span>
                    <span className="block text-[11px] text-on-surface-variant">매일 아침 8시 오늘의 추천 메뉴 자동 푸시</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setProfile(p => ({ ...p, alarmEnabled: !p.alarmEnabled }));
                    showToast(
                      profile.alarmEnabled
                        ? "일일 식단 알림이 비활성화되었습니다."
                        : "매일 아침 8시에 식단 알림이 전송됩니다! 📅"
                    );
                  }}
                  className={`w-11 h-6 rounded-full p-1 transition-all relative ${
                    profile.alarmEnabled ? "bg-primary" : "bg-outline-variant"
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full transition-all transform shadow-sm ${
                      profile.alarmEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Support section buttons */}
            <div className="space-y-3 pt-2">
              <h3 className="font-label-lg text-label-lg text-on-surface-variant px-1">고객 지원</h3>
              <div className="bg-surface-container-lowest rounded-[24px] overflow-hidden custom-card-shadow border border-[#EEF0EA]">
                <button
                  onClick={() => showToast("고객센터로 연결할 수 없는 미리보기 단계입니다.")}
                  className="w-full flex items-center justify-between p-5 hover:bg-surface-container-low transition-colors group cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <GraduationCap className="w-5 h-5 text-on-surface-variant group-hover:text-primary" />
                    <span className="text-sm font-semibold text-on-surface">고객센터 / 문의하기</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-outline-variant" />
                </button>
                <div className="h-[1px] bg-[#EEF0EA] mx-5"></div>
                
                <button
                  onClick={() => showToast("이용약관 및 개인정보 처리방침을 확인했습니다.")}
                  className="w-full flex items-center justify-between p-5 hover:bg-surface-container-low transition-colors group group-hover:text-primary cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-on-surface-variant group-hover:text-primary" />
                    <span className="text-sm font-semibold text-on-surface">이용약관 및 규정</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-outline-variant" />
                </button>
                <div className="h-[1px] bg-[#EEF0EA] mx-5"></div>
                
                <button
                  onClick={() => showToast("로그아웃되었습니다 (미리보기 세션 유지)")}
                  className="w-full flex items-center justify-between p-5 hover:bg-surface-container-low transition-colors group cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <X className="w-5 h-5 text-error" />
                    <span className="text-sm font-semibold text-error">세션 로그아웃</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-error/30" />
                </button>
              </div>
            </div>

            {/* App Footer */}
            <footer className="text-center py-6 space-y-1">
              <p className="text-xs text-on-surface-variant/40 leading-relaxed">
                © 2200 씨마스고등학교 급식<br />전국 중고등 학사 일정 및 고등학교 급식 포털
              </p>
            </footer>
          </motion.div>
        )}

      </main>

      {/* Global Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-40 bg-surface-container-lowest shadow-[0px_-10px_30px_rgba(79,111,0,0.05)] flex justify-around items-center px-4 py-3 rounded-t-2xl border-t border-surface-container">
        
        {/* Navigation Item: Home */}
        <button
          onClick={() => setTab("home")}
          className={`flex flex-col items-center justify-center py-1 px-3.5 transition-all duration-300 cursor-pointer ${
            tab === "home"
              ? "bg-secondary-container text-on-secondary-container rounded-full"
              : "text-on-surface-variant hover:bg-surface-container/50 rounded-full"
          }`}
        >
          <Utensils className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-bold">홈</span>
        </button>

        {/* Navigation Item: Calendar */}
        <button
          onClick={() => setTab("calendar")}
          className={`flex flex-col items-center justify-center py-1 px-3.5 transition-all duration-300 cursor-pointer ${
            tab === "calendar"
              ? "bg-secondary-container text-on-secondary-container rounded-full"
              : "text-on-surface-variant hover:bg-surface-container/50 rounded-full"
          }`}
        >
          <Calendar className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-bold">식단표</span>
        </button>

        {/* Navigation Item: Nutrition */}
        <button
          onClick={() => setTab("nutrition")}
          className={`flex flex-col items-center justify-center py-1 px-3.5 transition-all duration-300 cursor-pointer ${
            tab === "nutrition"
              ? "bg-secondary-container text-on-secondary-container rounded-full"
              : "text-on-surface-variant hover:bg-surface-container/50 rounded-full"
          }`}
        >
          <Calculator className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-bold">영양계산</span>
        </button>

        {/* Navigation Item: Persona Profile */}
        <button
          onClick={() => setTab("profile")}
          className={`flex flex-col items-center justify-center py-1 px-4 transition-all duration-300 cursor-pointer ${
            tab === "profile"
              ? "bg-secondary-container text-on-secondary-container rounded-full"
              : "text-on-surface-variant hover:bg-surface-container/50 rounded-full"
          }`}
        >
          <User className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-bold">프로필</span>
        </button>
      </nav>

      {/* MODAL 1: ADD ALLERGENS (MULTIPLE SELECTIONS) */}
      <AnimatePresence>
        {allergyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-surface-container-lowest w-full max-w-[380px] rounded-[24px] overflow-hidden shadow-xl border border-surface-container flex flex-col p-5"
            >
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-headline-sm text-headline-sm text-primary font-gmarket">
                  알레르기 필터 관리
                </h4>
                <button
                  onClick={() => setAllergyModalOpen(false)}
                  className="p-1 rounded-full hover:bg-surface-container"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-on-surface-variant mb-4">
                필터링할 식재료 알레르기 항목을 직접 선택하세요. 식단 정보 확인 시 경고 알림 대상이 됩니다.
              </p>

              {/* Grid of checkboxes */}
              <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto no-scrollbar py-1">
                {ALL_ALLERGENS.map(alg => {
                  const hasSelection = profile.allergies.includes(alg);
                  return (
                    <button
                      key={alg}
                      onClick={() => {
                        setProfile(p => {
                          const alreadySelected = p.allergies.includes(alg);
                          if (alreadySelected) {
                            return { ...p, allergies: p.allergies.filter(a => a !== alg) };
                          } else {
                            return { ...p, allergies: [...p.allergies, alg] };
                          }
                        });
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${
                        hasSelection
                          ? "bg-primary/5 border-primary text-primary"
                          : "bg-surface-container-low border-surface-container text-on-surface-variant"
                      }`}
                    >
                      <span>{alg}</span>
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center border text-[9px] ${
                          hasSelection ? "bg-primary border-primary text-white" : "border-outline-variant text-transparent"
                        }`}
                      >
                        ✓
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  setAllergyModalOpen(false);
                  showToast(`알레르기 프로필이 갱신되었습니다! (${profile.allergies.length}개)`);
                }}
                className="w-full bg-primary text-white py-3 rounded-full font-bold mt-5 text-xs transition-transform active:scale-[0.98]"
              >
                적용하기
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: NUTRITIONAL DETAILED STATS POPUP */}
      <AnimatePresence>
        {nutritionModalMeal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-surface-container-lowest w-full max-w-[380px] rounded-[24px] overflow-hidden shadow-xl border border-surface-container flex flex-col p-5"
            >
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-headline-sm text-headline-sm text-primary font-gmarket">
                  {nutritionModalMeal.mealType} 정밀 영양 데이터
                </h4>
                <button
                  onClick={() => setNutritionModalMeal(null)}
                  className="p-1 rounded-full hover:bg-surface-container"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-surface-container p-4 rounded-2xl mb-4 text-center">
                <p className="text-xs text-on-surface-variant mb-1">식단 총 섭취 칼로리</p>
                <p className="text-3xl font-bold text-primary">
                  {nutritionModalMeal.totalCalories} <span className="text-lg font-medium text-on-surface-variant">kcal</span>
                </p>
              </div>

              <div className="space-y-3.5">
                {/* Protein */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>단백질 (Protein)</span>
                    <span className="text-primary">{nutritionModalMeal.nutrition.protein}g</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, (nutritionModalMeal.nutrition.protein / 55) * 100)}%` }}></div>
                  </div>
                </div>

                {/* Carbohydrates */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>탄수화물 (Carbs)</span>
                    <span className="text-primary">{nutritionModalMeal.nutrition.carbs}g</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, (nutritionModalMeal.nutrition.carbs / 300) * 100)}%` }}></div>
                  </div>
                </div>

                {/* Fat */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>지방 (Fat)</span>
                    <span className="text-primary">{nutritionModalMeal.nutrition.fat}g</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, (nutritionModalMeal.nutrition.fat / 65) * 100)}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="mt-5 p-3.5 bg-surface-container-low rounded-xl text-[11px] text-on-surface-variant leading-relaxed border border-surface-container">
                💡 씨마스고등학교 영양 기준 권고안에 의거하여 산정되었으며, 성장기 청소년에 알맞은 균형잡힌 에너지를 공급합니다.
              </div>

              <button
                onClick={() => setNutritionModalMeal(null)}
                className="w-full bg-primary text-white py-3 rounded-full font-bold mt-5 text-xs transition-transform active:scale-[0.98]"
              >
                닫기
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
