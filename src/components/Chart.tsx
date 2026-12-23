import { copy } from '../content/copy.en';

export interface ChartBar {
  label: string;
  value: number;
}

interface ChartProps {
  title: string;
  bars: ChartBar[];
  suffix?: string;
}

// Narrow viewBox keeps labels readable at 320px wide screens (about 14px text).
const VIEW_WIDTH = 400;
const MAX_BAR_WIDTH = 364;
const ROW_HEIGHT = 74;
const TOP_PAD = 8;

/** Simple horizontal SVG bar chart with value labels and a screen-reader table. */
export function Chart({ title, bars, suffix = '' }: ChartProps) {
  const max = Math.max(...bars.map((bar) => bar.value), 1);
  const height = TOP_PAD + bars.length * ROW_HEIGHT + 8;
  const valueText = (value: number) => `${value}${suffix}`;
  const summary = bars.map((bar) => `${bar.label} ${valueText(bar.value)}`).join(', ');
  const ariaLabel = copy.surveysPage.chartLabel
    .replace('{title}', title)
    .replace('{bars}', summary);

  return (
    <div>
      <svg
        role="img"
        aria-label={ariaLabel}
        viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
        className="h-auto w-full"
      >
        {bars.map((bar, index) => {
          const rowTop = TOP_PAD + index * ROW_HEIGHT;
          const barWidth = Math.max(6, (bar.value / max) * MAX_BAR_WIDTH);
          const labelX = 4;
          const inside = barWidth >= 78;
          return (
            <g key={bar.label}>
              <text
                x={labelX}
                y={rowTop + 20}
                fill="#1B5E5E"
                fontSize="20"
                fontWeight="600"
                fontFamily="Satoshi, system-ui, sans-serif"
              >
                {bar.label}
              </text>
              <rect x={0} y={rowTop + 30} width={MAX_BAR_WIDTH} height="24" rx="8" fill="#E7E0D9" />
              <rect
                x={0}
                y={rowTop + 30}
                width={barWidth}
                height="24"
                rx="8"
                fill="#1B5E5E"
              />
              <text
                x={inside ? barWidth - 10 : barWidth + 10}
                y={rowTop + 48}
                textAnchor={inside ? 'end' : 'start'}
                fill={inside ? '#F5F1ED' : '#1B5E5E'}
                fontSize="17"
                fontWeight="700"
                fontFamily="Satoshi, system-ui, sans-serif"
              >
                {valueText(bar.value)}
              </text>
            </g>
          );
        })}
        <line
          x1={0}
          y1={height - 8}
          x2={MAX_BAR_WIDTH}
          y2={height - 8}
          stroke="#1B5E5E"
          strokeOpacity="0.25"
          strokeWidth="1.5"
        />
      </svg>

      <table className="sr-only">
        <caption>{copy.surveysPage.tableCaption.replace('{title}', title)}</caption>
        <thead>
          <tr>
            <th scope="col">{copy.surveysPage.columnLabel}</th>
            <th scope="col">{copy.surveysPage.columnValue}</th>
          </tr>
        </thead>
        <tbody>
          {bars.map((bar) => (
            <tr key={bar.label}>
              <th scope="row">{bar.label}</th>
              <td>{valueText(bar.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
