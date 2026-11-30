type ValidationHintProps = {
  message: string;
};

const ValidationHint = ({ message }: ValidationHintProps) => (
  <p
    className="absolute left-0 top-[calc(100%+2px)] z-10 flex items-center gap-1.5 text-xs leading-4 text-red-700"
    role="status"
  >
    <span
      className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-current text-[9px] font-semibold leading-none"
      aria-hidden="true"
    >
      !
    </span>
    {message}
  </p>
);

export default ValidationHint;
