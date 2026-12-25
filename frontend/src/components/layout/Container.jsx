export default function Container({ children, className = "" }) {
  return (
    <div
      className={`mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14 ${className}`}
    >
      {children}
    </div>
  );
}
