import { createIcon } from '../../createIcon';

const GradientCircleIcon = createIcon(
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    <defs>
      <linearGradient id="a" x1="0%" x2="100%" y1="0%" y2="100%">
        <stop
          offset="0%"
          style={{
            stopColor: '#ff0',
            stopOpacity: 1,
          }}
        />
        <stop
          offset="100%"
          style={{
            stopColor: 'red',
            stopOpacity: 1,
          }}
        />
      </linearGradient>
    </defs>
    <circle cx={12} cy={12} r={10} fill="url(#a)" />
  </svg>,
  {
    viewBox: '0 0 24 24',
    filled: false,
  }
);

GradientCircleIcon.displayName = 'GradientCircleIcon';

export default GradientCircleIcon;
