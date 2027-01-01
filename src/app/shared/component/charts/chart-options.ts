import { ApexTitleSubtitle } from 'ng-apexcharts';

/** خط الموقع داخل الرسوم، لأن ApexCharts يستخدم خطه الخاص افتراضياً */
export const CHART_FONT = '"Nunito Sans", "Tajawal", sans-serif';

export function chartTitle(text: string): ApexTitleSubtitle {
  return {
    text,
    style: { fontSize: '16px', fontWeight: 700, fontFamily: CHART_FONT },
  };
}
