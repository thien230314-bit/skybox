import { BodyProfile, BodyZone } from '../../data/bodyFitData';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

interface BodyBlueprintSvgProps {
  profile: BodyProfile;
  activeZone: BodyZone;
  onSelectZone: (zone: BodyZone) => void;
  recommendedTopSize: string;
  recommendedBottomSize: string;
  recommendedShoeSize: string;
}

/**
 * Calm Editorial Body Silhouette SVG (minimal hairlines, zero outer frame clutter)
 */
export function BodyBlueprintSvg({
  profile,
  activeZone,
  onSelectZone,
  recommendedTopSize,
  recommendedBottomSize,
  recommendedShoeSize,
}: BodyBlueprintSvgProps) {
  const { isDark } = useTheme();
  const { t } = useLanguage();

  const ink = isDark ? '#F4F4F5' : '#111111';
  const muted = isDark ? '#A1A1AA' : '#6B6B6A';
  const bodyFill = isDark ? 'rgba(34, 34, 42, 0.94)' : 'rgba(255, 255, 255, 0.92)';
  const axisStroke = isDark ? 'rgba(244, 244, 245, 0.16)' : 'rgba(17, 17, 17, 0.1)';
  const pointerLine = isDark ? 'rgba(244, 244, 245, 0.34)' : 'rgba(17, 17, 17, 0.28)';

  const torsoHalf = Math.min(34, Math.max(18, 18 + (profile.chestCm - 80) * 0.32));
  const bellyHalf = Math.min(35, Math.max(15, 15 + (profile.bellyCm - 65) * 0.34));
  const waistHalf = Math.min(30, Math.max(13, 13 + (profile.waistCm - 60) * 0.33));
  const hipHalf = Math.min(36, Math.max(20, 20 + (profile.hipCm - 82) * 0.33));
  const footSpread = profile.footWidth === 'wide' ? 24 : profile.footWidth === 'slim' ? 14 : 19;

  const isTopActive = activeZone === 'all' || activeZone === 'top';
  const isBottomActive = activeZone === 'all' || activeZone === 'bottom';
  const isFootActive = activeZone === 'all' || activeZone === 'foot';

  const cx = 135;

  return (
    <div className="select-none bg-[#F5F5F4]/45 p-4 dark:bg-[#1D1D24] sm:p-5">
      <div className="flex items-center justify-between border-b border-[#111111]/10 pb-2.5 text-xs dark:border-white/15">
        <span className="font-medium text-[#6B6B6A] dark:text-[#A1A1AA]">
          {t('Bấm vào vùng cơ thể để chỉnh nhanh', 'Tap any body zone to adjust')} · {profile.heightCm}cm / {profile.weightKg}kg
        </span>
        {activeZone !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectZone('all')}
            className="font-semibold text-[#111111] underline underline-offset-4 hover:text-[#9E1B24] dark:text-[#F4F4F5]"
          >
            {t('Xem cả 3 vùng', 'Show all 3 zones')}
          </button>
        )}
      </div>

      <div className="mt-2 flex items-center justify-center">
        <svg
          viewBox="0 0 270 358"
          className="h-[300px] w-full max-w-[270px] sm:h-[330px]"
          role="img"
          aria-label={t('Sơ đồ cơ thể chọn đồ theo vòng bụng, vòng eo và bàn chân', 'Interactive body measurement diagram')}
        >
          {/* Quiet Center Axis */}
          <line
            x1={cx}
            y1="14"
            x2={cx}
            y2="342"
            stroke={axisStroke}
            strokeDasharray="3 4"
            strokeWidth="1"
          />

          {/* Minimal Head */}
          <ellipse cx={cx} cy="34" rx="13" ry="16" fill={bodyFill} stroke={ink} strokeWidth="1.1" />
          <path d={`M ${cx - 5} 50 L ${cx - 5} 62 M ${cx + 5} 50 L ${cx + 5} 62`} stroke={ink} strokeWidth="1.1" />

          {/* ZONE 1: THÂN & BỤNG (ÁO) */}
          <g
            role="button"
            tabIndex={0}
            aria-label={t('Chọn vùng Thân trên và Bụng để tìm Áo', 'Select Torso & Belly zone for Tops')}
            onClick={() => onSelectZone('top')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelectZone('top');
            }}
            className="cursor-pointer outline-none"
          >
            <path
              d={`
                M ${cx - 9} 62
                Q ${cx - torsoHalf - 10} 68, ${cx - torsoHalf - 14} 82
                L ${cx - torsoHalf - 21} 148
                L ${cx - torsoHalf - 11} 150
                L ${cx - torsoHalf - 3} 100
                L ${cx - bellyHalf} 140
                L ${cx - waistHalf} 164
                L ${cx + waistHalf} 164
                L ${cx + bellyHalf} 140
                L ${cx + torsoHalf + 3} 100
                L ${cx + torsoHalf + 11} 150
                L ${cx + torsoHalf + 21} 148
                L ${cx + torsoHalf + 14} 82
                Q ${cx + torsoHalf + 10} 68, ${cx + 9} 62
                Z
              `}
              fill={activeZone === 'top' ? 'rgba(158, 27, 36, 0.16)' : bodyFill}
              stroke={activeZone === 'top' ? '#9E1B24' : ink}
              strokeWidth={activeZone === 'top' ? '1.6' : '1.1'}
              className="transition-all duration-300"
            />

            <line
              x1={cx - bellyHalf - 6}
              y1="130"
              x2={cx + bellyHalf + 6}
              y2="130"
              stroke={isTopActive ? '#9E1B24' : pointerLine}
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
            <circle cx={cx + bellyHalf + 6} cy="130" r="2.5" fill={isTopActive ? '#9E1B24' : ink} />

            <text
              x="192"
              y="98"
              fontSize="7.5"
              fontWeight="700"
              letterSpacing="0.8"
              fill={activeZone === 'top' ? '#E11D48' : muted}
            >
              {t(`THÂN · ÁO ${recommendedTopSize}`, `TORSO · TOP ${recommendedTopSize}`)}
            </text>
            <text x="192" y="111" fontSize="9.5" fontWeight="600" fill={ink}>
              {t(`Bụng ${profile.bellyCm}cm`, `Belly ${profile.bellyCm}cm`)}
            </text>
            <line
              x1={cx + bellyHalf + 6}
              y1="130"
              x2="188"
              y2="108"
              stroke={activeZone === 'top' ? '#9E1B24' : pointerLine}
              strokeWidth="0.9"
            />
          </g>

          {/* ZONE 2: EO & HÔNG (QUẦN & VÁY) */}
          <g
            role="button"
            tabIndex={0}
            aria-label={t('Chọn vùng Eo và Hông để tìm Quần', 'Select Waist & Hip zone for Bottoms')}
            onClick={() => onSelectZone('bottom')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelectZone('bottom');
            }}
            className="cursor-pointer outline-none"
          >
            <path
              d={`
                M ${cx - waistHalf} 164
                Q ${cx - hipHalf - 2} 186, ${cx - hipHalf + 1} 206
                L ${cx - hipHalf + 8} 298
                L ${cx - 8} 298
                L ${cx} 212
                L ${cx + 8} 298
                L ${cx + hipHalf - 8} 298
                L ${cx + hipHalf - 1} 206
                Q ${cx + hipHalf + 2} 186, ${cx + waistHalf} 164
                Z
              `}
              fill={activeZone === 'bottom' ? 'rgba(158, 27, 36, 0.16)' : bodyFill}
              stroke={activeZone === 'bottom' ? '#9E1B24' : ink}
              strokeWidth={activeZone === 'bottom' ? '1.6' : '1.1'}
              className="transition-all duration-300"
            />

            <line
              x1={cx - waistHalf - 5}
              y1="168"
              x2={cx + waistHalf + 5}
              y2="168"
              stroke={isBottomActive ? '#9E1B24' : pointerLine}
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
            <circle cx={cx - waistHalf - 5} cy="168" r="2.5" fill={isBottomActive ? '#9E1B24' : ink} />

            <text
              x="6"
              y="188"
              fontSize="7.5"
              fontWeight="700"
              letterSpacing="0.8"
              fill={activeZone === 'bottom' ? '#E11D48' : muted}
            >
              {t(`EO · QUẦN ${recommendedBottomSize}`, `WAIST · BOTTOM ${recommendedBottomSize}`)}
            </text>
            <text x="6" y="201" fontSize="9.5" fontWeight="600" fill={ink}>
              {profile.waistCm} / {profile.hipCm}cm
            </text>
            <line
              x1={cx - waistHalf - 5}
              y1="168"
              x2="78"
              y2="192"
              stroke={activeZone === 'bottom' ? '#9E1B24' : pointerLine}
              strokeWidth="0.9"
            />
          </g>

          {/* ZONE 3: BÀN CHÂN (GIÀY SNEAKER) */}
          <g
            role="button"
            tabIndex={0}
            aria-label={t('Chọn vùng Bàn chân để tìm Giày Sneaker', 'Select Foot zone for Sneakers')}
            onClick={() => onSelectZone('foot')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelectZone('foot');
            }}
            className="cursor-pointer outline-none"
          >
            <path
              d={`M ${cx - hipHalf + 8} 298 L ${cx - hipHalf + 1} 322 Q ${cx - hipHalf - footSpread + 8} 332, ${cx - 8} 328 L ${cx - 8} 298 Z`}
              fill={activeZone === 'foot' ? 'rgba(158, 27, 36, 0.16)' : bodyFill}
              stroke={activeZone === 'foot' ? '#9E1B24' : ink}
              strokeWidth={activeZone === 'foot' ? '1.6' : '1.1'}
              className="transition-all duration-300"
            />
            <path
              d={`M ${cx + 8} 298 L ${cx + 8} 328 Q ${cx + hipHalf + footSpread - 8} 332, ${cx + hipHalf - 1} 322 L ${cx + hipHalf - 8} 298 Z`}
              fill={activeZone === 'foot' ? 'rgba(158, 27, 36, 0.16)' : bodyFill}
              stroke={activeZone === 'foot' ? '#9E1B24' : ink}
              strokeWidth={activeZone === 'foot' ? '1.6' : '1.1'}
              className="transition-all duration-300"
            />

            <text
              x="184"
              y="314"
              fontSize="7.5"
              fontWeight="700"
              letterSpacing="0.8"
              fill={activeZone === 'foot' ? '#E11D48' : muted}
            >
              {t(`CHÂN · EU ${recommendedShoeSize}`, `FOOT · EU ${recommendedShoeSize}`)}
            </text>
            <text x="184" y="327" fontSize="9.5" fontWeight="600" fill={ink}>
              {profile.footLengthCm.toFixed(1)}cm · {profile.footWidth === 'wide' ? t('Bè', 'Wide') : profile.footWidth === 'slim' ? t('Thon', 'Slim') : t('Vừa', 'Std')}
            </text>
            <line
              x1={cx + hipHalf + 2}
              y1="316"
              x2="180"
              y2="316"
              stroke={isFootActive ? '#9E1B24' : pointerLine}
              strokeWidth="0.9"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
