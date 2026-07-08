export default function Loader({ size = 'md', text = 'Loading...' }) {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4" id="loader">
      <div
        className={`${sizeClasses[size]} border-surface-200 border-t-primary-600 rounded-full animate-spin`}
      />
      {text && <p className="text-sm text-surface-500 animate-pulse">{text}</p>}
    </div>
  );
}
