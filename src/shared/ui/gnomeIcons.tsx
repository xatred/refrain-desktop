// Official GNOME Adwaita Symbolic Icons & Icon Development Kit SVGs.
// Sources:
//   - https://gitlab.gnome.org/GNOME/adwaita-icon-theme (Adwaita/symbolic)
//   - https://gitlab.gnome.org/Teams/Design/icon-development-kit (icons)
import type { SVGProps } from "react";

export type AdwIconProps = SVGProps<SVGSVGElement> & {
  size?: number;
  weight?: string;
};

// Source: adwaita-icon-theme/actions/media-playback-start-symbolic.svg
export function AdwPlayIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M2 2.5v11c0 1.5 1.269531 1.492188 1.269531 1.492188h.128907c.246093.003906.488281-.050782.699218-.171876l9.796875-5.597656c.433594-.242187.65625-.734375.65625-1.226562 0-.492188-.222656-.984375-.65625-1.222656L4.097656 1.175781C3.886719 1.054688 3.644531 1 3.398438 1h-.128907S2 1 2 2.5m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/media-playback-pause-symbolic.svg
export function AdwPauseIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M3 1h3c.550781 0 1 .449219 1 1v12c0 .550781-.449219 1-1 1H3c-.550781 0-1-.449219-1-1V2c0-.550781.449219-1 1-1m0 0"
        fill="currentColor"
      />
      <path
        d="M10 1h3c.550781 0 1 .449219 1 1v12c0 .550781-.449219 1-1 1h-3c-.550781 0-1-.449219-1-1V2c0-.550781.449219-1 1-1m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/media-skip-backward-symbolic.svg
export function AdwPreviousIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M15 3v10c0 1-1.085938 1-1.085938 1h-.113281c-.210937 0-.417969-.046875-.601562-.148438L4.800781 9.050781c-.375-.207031-.5625-.628906-.5625-1.050781s.1875-.84375.5625-1.050781l8.398438-4.800781C13.382812 2.046875 13.589844 2 13.800781 2h.113281S15 2 15 3m0 0"
        fill="currentColor"
      />
      <path
        d="M1.5 2h1c.277344 0 .5.222656.5.5v11c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-11c0-.277344.222656-.5.5-.5m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/media-skip-forward-symbolic.svg
export function AdwNextIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M1 3v10c0 1 1.085938 1 1.085938 1h.113281c.210937 0 .417969-.046875.601562-.148438l8.398438-4.800781c.375-.207031.5625-.628906.5625-1.050781s-.1875-.84375-.5625-1.050781L2.800781 2.148438C2.617188 2.046875 2.410156 2 2.199219 2h-.113281S1 2 1 3m0 0"
        fill="currentColor"
      />
      <path
        d="M14.5 2h-1c-.277344 0-.5.222656-.5.5v11c0 .277344.222656.5.5.5h1c.277344 0 .5-.222656.5-.5v-11c0-.277344-.222656-.5-.5-.5m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/media-seek-backward-symbolic.svg
export function AdwRewindIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7 4.003906c-.179688-.003906-.359375.046875-.515625.140625l-5 3c-.648437.386719-.648437 1.328125 0 1.714844l5 3C6.640625 11.953125 6.820312 12 7 12v.003906c1-.003906 1-1 1-1v-6s.003906-1-1-1m0 0"
        fill="currentColor"
      />
      <path
        d="M14 4.003906c-.179688-.003906-.359375.046875-.515625.140625l-5 3c-.648437.386719-.648437 1.328125 0 1.714844l5 3C13.640625 11.953125 13.820312 12 14 12v.003906c1-.003906 1-1 1-1v-6s.003906-1-1-1m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/media-seek-forward-symbolic.svg
export function AdwFastForwardIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M2 4c.179688 0 .359375.046875.515625.140625l5 3c.648437.386719.648437 1.328125 0 1.71875l-5 3C2.359375 11.949219 2.179688 12 2 11.996094 1 12 1 11 1 11V5S.996094 4 2 4m0 0"
        fill="currentColor"
      />
      <path
        d="M9 4c.179688 0 .359375.046875.515625.140625l5 3c.648437.386719.648437 1.328125 0 1.71875l-5 3C9.359375 11.949219 9.179688 12 9 11.996094 8 12 8 11 8 11V5s-.003906-1 1-1m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/media-playlist-shuffle-symbolic.svg
export function AdwShuffleIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M12 1v2H9c-.859375 0-1.59375.480469-2.011719 1.007812-.417969.523438-.648437 1.074219-.882812 1.542969L6 5.761719l-.105469-.210938c-.191406-.382812-.386719-.816406-.671875-1.25C4.808594 3.667969 4.015625 3 3 3H0v2h3c.296875 0 .316406.039062.550781.398438.164063.246093.34375.625.554688 1.050781L4.882812 8l-.777343 1.550781c-.261719.523438-.476563.96875-.65625 1.199219C3.265625 10.976562 3.25 11 3 11H0v2h3c.859375 0 1.59375-.480469 2.011719-1.007812.417969-.523438.648437-1.074219.882812-1.542969L6 10.238281l.105469.210938c.164062.328125.335937.703125.5625 1.078125C7.082031 12.214844 7.890625 13 9 13h3v2h1v-.007812c.265625.003906.519531-.101563.707031-.285157l2-2c.390625-.390625.390625-1.023437 0-1.414062l-2-2c-.1875-.183594-.441406-.289063-.707031-.285157V9h-1v2H9c-.324219 0-.351562-.058594-.617188-.503906-.148437-.242188-.304687-.574219-.488281-.945313L7.117188 8l.777343-1.550781c.261719-.523438.476563-.96875.65625-1.199219C8.734375 5.023438 8.75 5 9 5h3v2h1v-.007812c.265625.003906.519531-.101563.707031-.285157l2-2c.390625-.390625.390625-1.023437 0-1.414062l-2-2c-.1875-.183594-.441406-.289063-.707031-.285157V1zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/media-playlist-repeat-symbolic.svg
export function AdwRepeatIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M8 1v2H4C1.800781 3 0 4.800781 0 7v2c0 1.019531.386719 1.964844 1.019531 2.671875.367188.410156 1 .445313 1.410157.078125.414062-.367188.449218-1 .078124-1.414062C2.191406 9.984375 2 9.523438 2 9V7c0-1.125.875-2 2-2h4v2h1v-.007812c.265625.003906.519531-.101563.707031-.285157l2-2c.390625-.390625.390625-1.023437 0-1.414062l-2-2c-.1875-.183594-.441406-.289063-.707031-.285157V1zm6.289062 3c-.265624-.011719-.523437.078125-.71875.257812-.414062.367188-.449218 1-.078124 1.410157C13.808594 6.023438 14 6.484375 14 7.007812v2c0 1.125-.875 2-2 2H8V9H7v.007812c-.265625-.003906-.519531.101563-.707031.285157l-2 2c-.390625.390625-.390625 1.023437 0 1.414062l2 2c.1875.183594.441406.289063.707031.285157V15h1v-1.992188h4c2.199219 0 4-1.804687 4-4v-2c0-1.023437-.386719-1.96875-1.019531-2.675781-.175781-.199219-.425781-.316406-.691407-.332031m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/media-playlist-repeat-song-symbolic.svg
export function AdwRepeatOneIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7 1v2H4C1.800781 3 0 4.800781 0 7v2c0 1.019531.386719 1.964844 1.019531 2.671875.367188.410156 1 .445313 1.410157.078125.414062-.367188.449218-1 .078124-1.414062C2.191406 9.984375 2 9.523438 2 9V7c0-1.125.875-2 2-2h3v2h1v-.007812c.265625.003906.519531-.101563.707031-.285157l2-2c.207031-.207031.3125-.496093.289063-.789062 0-.015625-.003906-.03125-.007813-.046875-.007812-.070313-.023437-.136719-.046875-.203125-.011718-.035157-.023437-.070313-.042968-.101563 0-.007812-.003907-.011718-.007813-.019531-.011719-.023437-.027344-.046875-.039063-.070313-.007812-.011718-.019531-.027343-.027343-.039062-.015625-.019531-.027344-.042969-.042969-.0625l-.023438-.023438c-.015624-.019531-.03125-.039062-.050781-.058593l-2-2c-.1875-.183594-.441406-.289063-.707031-.285157V1zm7 1c-1.105469 0-2 .894531-2 2s.894531 2 2 2 2-.894531 2-2-.894531-2-2-2m1 5c-.550781 0-1 .449219-1 1v1.007812c0 1.125-.875 2-2 2H8V9H7v.007812c-.265625-.003906-.519531.101563-.707031.285157l-2 2c-.390625.390625-.390625 1.023437 0 1.414062l2 2c.1875.183594.441406.289063.707031.285157V15h1v-1.992188h4c2.199219 0 4-1.804687 4-4V8c0-.550781-.449219-1-1-1m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/audio-volume-high-symbolic.svg
export function AdwVolumeHighIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7 1.007812c-.296875-.003906-.578125.125-.769531.351563L3 5H2C.90625 5 0 5.84375 0 7v2c0 1.089844.910156 2 2 2h1l3.230469 3.640625c.210937.253906.492187.363281.769531.359375zm6.460938.960938c-.191407-.003906-.386719.054688-.558594.167969-.457032.3125-.578125.933593-.269532 1.390625 1.824219 2.707031 1.824219 6.238281 0 8.945312-.308593.457032-.1875 1.078125.269532 1.390625.457031.308594 1.078125.1875 1.390625-.269531C15.429688 11.902344 16 9.953125 16 8s-.570312-3.902344-1.707031-5.59375c-.195313-.285156-.511719-.4375-.832031-.4375m-3.421876 2.019531c-.222656-.007812-.453124.058594-.644531.203125-.261719.199219-.394531.5-.394531.804688v.058594c.011719.191406.074219.375.199219.535156 1.074219 1.429687 1.074219 3.390625 0 4.816406-.125.164062-.1875.347656-.199219.535156v.0625c0 .304688.132812.605469.394531.804688.441407.332031 1.066407.242187 1.398438-.199219C11.597656 10.542969 12 9.273438 12 8s-.402344-2.542969-1.207031-3.613281c-.183594-.246094-.464844-.382813-.753907-.398438m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/audio-volume-medium-symbolic.svg
export function AdwVolumeMediumIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7 1.007812c-.296875-.003906-.578125.125-.769531.351563L3 5H2C.90625 5 0 5.84375 0 7v2c0 1.089844.910156 2 2 2h1l3.230469 3.640625c.210937.253906.492187.363281.769531.359375zm3.039062 2.980469c-.222656-.007812-.453124.058594-.644531.203125-.261719.199219-.394531.5-.394531.804688V5.0625c.011719.1875.078125.371094.199219.527344 1.074219 1.429687 1.074219 3.390625 0 4.816406-.121094.160156-.1875.34375-.199219.53125v.066406c0 .304688.132812.605469.394531.804688.441407.332031 1.066407.242187 1.398438-.199219C11.597656 10.542969 12 9.273438 12 8s-.402344-2.542969-1.207031-3.613281c-.183594-.246094-.464844-.382813-.753907-.398438m0 0"
        fill="currentColor"
      />
      <path
        d="M13.460938 1.96875c-.191407-.003906-.386719.054688-.558594.167969-.457032.3125-.578125.933593-.269532 1.390625 1.824219 2.707031 1.824219 6.238281 0 8.945312-.308593.457032-.1875 1.078125.269532 1.390625.457031.308594 1.078125.1875 1.390625-.269531C15.429688 11.902344 16 9.953125 16 8s-.570312-3.902344-1.707031-5.59375c-.195313-.285156-.511719-.4375-.832031-.4375m0 0"
        fillOpacity={0.34902}
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/audio-volume-low-symbolic.svg
export function AdwVolumeLowIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7 1.007812c-.296875-.003906-.578125.125-.769531.351563L3 5H2C.90625 5 0 5.84375 0 7v2c0 1.089844.910156 2 2 2h1l3.230469 3.640625c.210937.253906.492187.363281.769531.359375zm2.957031 2.980469C9.757812 4 9.5625 4.0625 9.394531 4.191406c-.441406.332032-.53125.960938-.195312 1.402344 1.074219 1.425781 1.074219 3.386719 0 4.8125-.335938.441406-.246094 1.070312.195312 1.402344.441407.332031 1.066407.242187 1.398438-.195313C11.597656 10.542969 12 9.273438 12 8s-.402344-2.542969-1.207031-3.613281c-.183594-.246094-.464844-.382813-.753907-.398438h-.085937zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/audio-volume-muted-symbolic.svg
export function AdwVolumeMuteIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7 1.007812c-.296875-.003906-.578125.125-.769531.351563L3 5H2C.90625 5 0 5.84375 0 7v2c0 1.089844.910156 2 2 2h1l3.230469 3.640625c.210937.253906.492187.363281.769531.359375zm0 0"
        fill="currentColor"
      />
      <path
        d="M10 5c-.265625 0-.519531.105469-.707031.292969-.390625.390625-.390625 1.023437 0 1.414062L10.585938 8 9.292969 9.292969c-.390625.390625-.390625 1.023437 0 1.414062s1.023437.390625 1.414062 0L12 9.414062l1.292969 1.292969c.390625.390625 1.023437.390625 1.414062 0s.390625-1.023437 0-1.414062L13.414062 8l1.292969-1.292969c.390625-.390625.390625-1.023437 0-1.414062C14.519531 5.105469 14.265625 5 14 5s-.519531.105469-.707031.292969L12 6.585938l-1.292969-1.292969C10.519531 5.105469 10.265625 5 10 5m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/sliders.svg
export function AdwEqualizerIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 8 13 L 1 13 M 12 13 L 15 13 M 7 8 L 15 8 M 3 8 L 1 8 M 13 3 L 15 3 M 9 3 L 1 3 M 12 13 C 12 14.1045694, 11.1045694 15, 10 15 C 8.89543056 15, 8 14.1045694, 8 13 C 8 11.8954306, 8.89543056 11, 10 11 C 11.1045694 11, 12 11.8954306, 12 13 Z M 7 8 C 7 9.10456944, 6.10456944 10, 5 10 C 3.89543056 10, 3 9.10456944, 3 8 C 3 6.89543056, 3.89543056 6, 5 6 C 6.10456944 6, 7 6.89543056, 7 8 Z M 13 3 C 13 4.10456944, 12.1045694 5, 11 5 C 9.89543056 5, 9 4.10456944, 9 3 C 9 1.89543045, 9.89543056 1, 11 1 C 12.1045694 1, 13 1.89543045, 13 3 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: icon-development-kit/speedometer.svg
export function AdwSpeedIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 9.5126915 8 L 7.13966751 10.4134436 C 7.13626766 10.4168444, 7.01233721 10.5426493, 6.91174555 10.748621 C 6.5872941 11.4350643, 6.87957144 12.2528963, 7.56333017 12.5800285 C 8.24709129 12.9044809, 9.06760502 12.6121988, 9.39205647 11.9284449 C 9.44570255 11.8072042, 9.49849319 11.5969391, 9.5126915 11.5181761 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="miter"
      />
      <path
        d="M 2 10 L 1 10 C 1 6.13400698, 4.13400698 3, 8 3 C 11.8659935 3, 15 6.13400698, 15 10 L 14 10"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: icon-development-kit/music-queue.svg
export function AdwQueueIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 3 5 L 3 11 M 6 5 L 6 11 M 9.00184536 5.291821 L 9.00184536 10.7081776 C 9.00184536 10.9843884, 9.1510334 11.2392473, 9.39238358 11.3753357 C 9.63373375 11.511425, 9.92993164 11.5077028, 10.167757 11.3655939 L 14.6343088 8.69667244 C 14.8800335 8.54984283, 15.030386 8.28538418, 15.030386 7.99999905 C 15.030386 7.71461439, 14.8800335 7.45015526, 14.6343088 7.30332613 L 10.167757 4.63440466 C 9.92993164 4.49229527, 9.63373375 4.48857403, 9.39238358 4.6246624 C 9.1510334 4.76075125, 9.00184536 5.01561022, 9.00184536 5.291821 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/format-justify-left-symbolic.svg
export function AdwLyricsIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M1 1v2h14V1zm0 4v2h10V5zm0 4v2h14V9zm0 4v2h10v-2zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/heart.svg
export function AdwHeartIcon({
  filled = false,
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps & { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      {filled ? (
        <>
          <path
            d="M 15.000001 6.75699997 C 14.9967012 4.67836046, 13.3086395 2.9961307, 11.2300014 3 C 9.86000061 3, 8.6600008 3.73000002, 8.00000095 4.82200003 C 7.31711674 3.69049978, 6.09159899 2.99920201, 4.77000046 3 C 2.69136143 2.99612999, 1.00331104 4.67835999, 1.00000048 6.75699997 C 0.999415338 7.79528189, 1.43047464 8.78708076, 2.19000053 9.49499989 L 2.18900061 9.49499989 L 6.07478714 13.1761618 C 7.15450621 14.1990232, 8.84556293 14.1990957, 9.92537022 13.1763277 L 13.8120012 9.49499989 L 13.8100014 9.49499989 C 14.5696278 8.78715229, 15.0007076 7.79530668, 15.000001 6.75699997"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <path
            d="M 15.000001 6.75699997 C 14.9967012 4.67836046, 13.3086395 2.9961307, 11.2300014 3 C 9.86000061 3, 8.6600008 3.73000002, 8.00000095 4.82200003 C 7.31711674 3.69049978, 6.09159899 2.99920201, 4.77000046 3 C 2.69136143 2.99612999, 1.00331104 4.67835999, 1.00000048 6.75699997 C 0.999415338 7.79528189, 1.43047464 8.78708076, 2.19000053 9.49499989 L 2.18900061 9.49499989 L 6.07478714 13.1761618 C 7.15450621 14.1990232, 8.84556293 14.1990957, 9.92537022 13.1763277 L 13.8120012 9.49499989 L 13.8100014 9.49499989 C 14.5696278 8.78715229, 15.0007076 7.79530668, 15.000001 6.75699997"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}

// Source: icon-development-kit/clock.svg
export function AdwClockIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 15 8 C 15 11.866, 11.866 15, 8 15 C 4.13401 15, 1 11.866, 1 8 C 1 4.13401, 4.13401 1, 8 1 C 11.866 1, 15 4.13401, 15 8 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 8.5 8.5 C 8.5 8.77614, 8.27614 9, 8 9 C 7.72386 9, 7.5 8.77614, 7.5 8.5 C 7.5 8.22386, 7.72386 8, 8 8 C 8.27614 8, 8.5 8.22386, 8.5 8.5 Z M 6 6.508 L 7.64639 8.15439 M 8.3547 8.15551 L 11.53 5"
        fill="none"
        stroke="currentColor"
        strokeWidth={0.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/places/folder-music-symbolic.svg
export function AdwFolderMusicIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M8 1C6.355469 1 5 2.355469 5 4v4.339844C4.542969 8.125 4.035156 8 3.5 8 1.578125 8 0 9.578125 0 11.5S1.578125 15 3.5 15c1.914062 0 3.492188-1.570312 3.5-3.484375V4c0-.5625.4375-1 1-1h4c.5625 0 1 .4375 1 1v4.339844C12.542969 8.125 12.035156 8 11.5 8 9.578125 8 8 9.578125 8 11.5S9.578125 15 11.5 15s3.5-1.578125 3.5-3.5V4c0-1.644531-1.355469-3-3-3zm-4.5 9c.839844 0 1.5.660156 1.5 1.5v.015625C4.992188 12.347656 4.335938 13 3.5 13c-.839844 0-1.5-.660156-1.5-1.5S2.660156 10 3.5 10m8 0c.839844 0 1.5.660156 1.5 1.5s-.660156 1.5-1.5 1.5-1.5-.660156-1.5-1.5.660156-1.5 1.5-1.5m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/music-note.svg
export function AdwMusicNoteIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 14 11.4851112 L 14 4 C 14 2.89543056, 13.1045694 2, 12 2 L 8 2 C 6.89548016 2, 6.00013828 2.89548039, 6.00030851 4 L 6.00146866 11.5385504 M 14 11.4851122 C 14 12.8576012, 12.8873777 13.9702225, 11.5148888 13.9702225 C 10.1423998 13.9702225, 9.02977753 12.8576002, 9.02977753 11.4851112 C 9.02977848 10.1126223, 10.1423998 9, 11.5148888 9.00000095 C 12.8873777 9, 14 10.1126223, 14 11.4851112 Z M 6.00147152 11.5385523 C 6.00147152 12.9110394, 4.85907078 14, 3.48658228 14 C 2.1140933 14, 1.0014714 12.8873777, 1.00147152 11.5148888 C 1.00147176 10.1423998, 2.11409354 9.02977848, 3.48658228 9.02977848 C 4.85907078 9.02977848, 6.00147152 10.1660614, 6.00147152 11.5385504 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: icon-development-kit/cd.svg
export function AdwDiscIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 10.5 8 C 10.5 9.38071251, 9.38071156 10.5, 7.99999952 10.5 C 6.61928749 10.5, 5.49999952 9.38071156, 5.49999952 8 C 5.49999952 6.61928797, 6.61928749 5.5, 7.99999952 5.5 C 9.38071156 5.49999952, 10.5 6.61928797, 10.5 8 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 15 8 C 15 11.8659935, 11.8659935 15, 8 15 C 4.13400698 15, 1 11.8659935, 1 8 C 1 4.13400698, 4.13400698 1, 8 1 C 11.8659935 1, 15 4.13400698, 15 8 Z M 8 8 L 8 8.0010004"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: icon-development-kit/music-artist.svg
export function AdwArtistIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 15 10 L 14 10 C 13.4477148 10, 13 10.4477148, 13 11 L 13 14 C 13 14.5522852, 12.5522852 15, 12 15 C 11.4477148 15, 11 14.5522852, 11 14 C 11 13.4477148, 11.4477148 13, 12 13 L 13 13 M 10 10 L 6 10 C 4.34314585 10, 3 11.3431454, 3 13 L 3 14 M 10 5 C 10 6.10456944, 9.10456944 7, 8 7 C 6.89543056 7, 6 6.10456944, 6 5 C 6 3.89543056, 6.89543056 3, 8 3 C 9.10456944 3, 10 3.89543056, 10 5 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeDasharray="none"
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: icon-development-kit/music-playlist.svg
export function AdwPlaylistIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 1 13 L 15 13 M 1 8 L 5 8 M 5 3 L 1 3 M 9.00184536 2.79338884 L 9.00184536 8.20974541 C 9.00184536 8.48595619, 9.1510334 8.74081516, 9.39238358 8.87690353 C 9.63373375 9.01299286, 9.92993164 9.00927067, 10.167757 8.86720371 L 14.6343088 6.19828224 C 14.8800344 6.05145264, 15.030386 5.78699398, 15.030386 5.50160885 C 15.030386 5.21622419, 14.8800344 4.95176506, 14.6343088 4.80493593 L 10.167757 2.1359725 C 9.92993164 1.99386311, 9.63373375 1.99014175, 9.39238358 2.12623024 C 9.1510334 2.26231909, 9.00184536 2.51717806, 9.00184536 2.79338884 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: icon-development-kit/radio-wave.svg
export function AdwRadioIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 3.05025196 12.9497471 C 0.31658271 10.2160769, 0.31658271 5.78392267, 3.05025196 3.05025268 M 4.81802273 11.1819773 C 3.06066513 9.42461967, 3.06066513 6.57538033, 4.81802273 4.81802273 M 12.949748 12.9497471 C 15.6834173 10.2160769, 15.6834173 5.78392267, 12.949748 3.05025268 M 11.1819773 11.1819773 C 12.9393349 9.42461967, 12.9393349 6.57538033, 11.1819773 4.81802273 M 6 8 C 6 9.10456944, 6.89543056 10, 8 10 C 9.10456944 10, 10 9.10456944, 10 8 C 10 6.89543056, 9.10456944 6, 8 6 C 6.89543056 6, 6 6.89543056, 6 8 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: icon-development-kit/magic-wand.svg
export function AdwSparklesIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 15 15 L 10 10 M 5.38255501 1.26668096 L 5.08049679 1.59233475 C 4.3866744 2.3403554, 3.3595922 2.68340254, 2.3555038 2.50248647 L 2.00873113 2.44000506 C 1.7032305 2.38495994, 1.39283514 2.50713229, 1.20681405 2.75564146 C 1.02079296 3.00415039, 0.991035938 3.33639407, 1.12993574 3.61400437 L 1.35066056 4.05515289 C 1.81187439 4.9769516, 1.81202245 6.0621357, 1.35106027 6.98406029 L 1.12953579 7.42710876 C 0.990682602 7.70481539, 1.02051353 8.03711796, 1.20660782 8.28565407 C 1.39270198 8.53418922, 1.70316613 8.65636444, 2.00873113 8.60130787 L 2.3555038 8.53882694 C 3.35959244 8.35791111, 4.38667488 8.70095825, 5.08049679 9.44897938 L 5.38255501 9.77463245 C 5.58647919 9.99448681, 5.89880753 10.0772028, 6.18481922 9.98710155 C 6.47083092 9.89700031, 6.67935419 9.65020275, 6.72044325 9.35316277 L 6.79314995 8.82755852 C 6.93387556 7.81023359, 7.5592823 6.92435694, 8.47080326 6.45119429 L 8.8123579 6.27389574 C 9.09386921 6.12776613, 9.27050877 5.83696222, 9.27042007 5.5197835 C 9.27033138 5.20260525, 9.0935297 4.91190004, 8.81193733 4.76592731 L 8.47122288 4.58930635 C 7.55950785 4.1166873, 6.93386459 3.23099875, 6.79314947 2.21375155 L 6.72044325 1.68815053 C 6.67935371 1.39111078, 6.47083092 1.14431334, 6.18481922 1.05421221 C 5.89880753 0.96411109, 5.58647919 1.04682696, 5.38255501 1.26668096 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/go-home-symbolic.svg
export function AdwHomeIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M8 .363281c-.5 0-1 .167969-1.40625.507813L2.128906 4.59375C1.414062 5.1875 1 6.070312 1 7v6c0 1.65625 1.34375 3 3 3h8c1.65625 0 3-1.34375 3-3V7c0-.929688-.414062-1.8125-1.128906-2.40625L9.40625.871094C9 .53125 8.5.363281 8 .363281m-.015625 1.996094c.050781-.003906.101563.011719.144531.046875l4.464844 3.722656C12.851562 6.34375 13 6.664062 13 7v6c0 .5625-.4375 1-1 1h-2V9c0-.554688-.445312-1-1-1H7c-.554688 0-1 .445312-1 1v5H4c-.5625 0-1-.4375-1-1V7c0-.335938.148438-.65625.40625-.871094L7.871094 2.40625c.035156-.027344.074218-.042969.113281-.046875m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/edit-find-symbolic.svg
export function AdwSearchIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M6.5 0C2.921875 0 0 2.921875 0 6.5S2.921875 13 6.5 13c1.429688 0 2.753906-.46875 3.828125-1.257812l2.945313 2.945312c.957031.9375 2.363281-.5 1.40625-1.4375L11.75 10.320312C12.535156 9.246094 13 7.925781 13 6.5 13 2.921875 10.078125 0 6.5 0m0 2C8.996094 2 11 4.003906 11 6.5S8.996094 11 6.5 11 2 8.996094 2 6.5 4.003906 2 6.5 2m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/library.svg
export function AdwLibraryIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 1 15 L 1 2 L 3 2 L 3 15 Z"
        fill="none"
        fillRule="nonzero"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
      <path
        d="M 6 15 L 6 5"
        fill="none"
        fillRule="nonzero"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="miter"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
      <path
        d="M 9 3 L 9 15"
        fill="none"
        fillRule="nonzero"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="miter"
        strokeMiterlimit={5.79096}
        strokeOpacity={1}
      />
      <path
        d="M 10.9062 1.46875 L 14.5 14.625"
        fill="none"
        fillRule="nonzero"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/categories/preferences-system-symbolic.svg
export function AdwSettingsIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="m13.855469 0-1.539063 1.4375c-.453125.421875-.53125 1.148438-.269531 1.707031L6.160156 9.140625h-.03125c-.257812-.128906-.550781-.183594-.839844-.148437-.328124.046874-.632812.199218-.867187.441406L.476562 13.429688c-.390625.375-.546875.933593-.40625 1.457031.140626.523437.554688.929687 1.082032 1.058593.527344.132813 1.082031-.03125 1.453125-.425781l3.945312-3.996093c.472657-.453126.59375-1.15625.296875-1.738282l5.890625-5.964844c.558594.25 1.273438.148438 1.707031-.289062l1.414063-1.5625zM3.546875.089844c-.398437 0-.785156.09375-1.140625.21875L4.289062 2.1875c.390626.382812.390626 1 0 1.386719l-.710937.707031c-.386719.386719-1 .386719-1.390625 0L.304688 2.402344c-.125.355468-.21875.742187-.21875 1.140625 0 1.90625 1.550781 3.453125 3.460937 3.453125.402344 0 .789063-.09375 1.144531-.21875l1.175782 1.171875h.058593l2.070313-2.0625-1.203125-1.203125c.125-.359375.214843-.742188.214843-1.140625 0-1.90625-1.546874-3.453125-3.460937-3.453125m6.550781 7.890625-2.070312 2.066406c.011718.027344.023437.058594.03125.089844l1.144531 1.140625c-.125.355468-.21875.742187-.21875 1.140625 0 1.902343 1.550781 3.449219 3.460937 3.449219.433594 0 .855469-.101563 1.238282-.246094l-2.007813-2c-.386719-.386719-.386719-1.035156 0-1.417969l.679688-.679687c.195312-.191407.457031-.308594.710937-.308594s.515625.117187.710938.308594l1.945312 1.941406c.105469-.328125.183594-.683594.183594-1.046875 0-1.90625-1.546875-3.453125-3.460938-3.453125-.398437 0-.785156.09375-1.140624.21875zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/ui/pan-start-symbolic.svg
export function AdwChevronLeftIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="m8.285156 12.699219-3.917968-4c-.378907-.390625-.378907-1.007813 0-1.394531l3.917968-4c.382813-.398438 1.015625-.40625 1.414063-.019532.394531.382813.402343 1.015625.019531 1.414063L6.476562 8l3.242188 3.300781c.382812.398438.375 1.03125-.019531 1.417969-.398438.382812-1.03125.375-1.414063-.019531m0 0"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/ui/pan-end-symbolic.svg
export function AdwChevronRightIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7 13c.265625 0 .519531-.101562.707031-.292969l4-4c.390625-.390625.390625-1.023437 0-1.414062l-4.003906-4c-.390625-.386719-1.023437-.386719-1.414063 0-.386718.394531-.386718 1.027343.003907 1.414062L9.585938 8l-3.292969 3.292969c-.390625.390625-.390625 1.027343 0 1.414062C6.480469 12.898438 6.734375 13 7 13m0 0"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/ui/pan-down-symbolic.svg
export function AdwChevronDownIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="m3.292969 7.707031 4 4c.390625.390625 1.023437.390625 1.414062 0l4-4c.390625-.390625.390625-1.023437 0-1.414062s-1.023437-.390625-1.414062 0L8 9.585938 4.707031 6.292969c-.390625-.390625-1.023437-.390625-1.414062 0s-.390625 1.023437 0 1.414062m0 0"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/ui/pan-up-symbolic.svg
export function AdwChevronUpIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="m3.300781 9.203125 4-3.917969c.390625-.378906 1.007813-.378906 1.394531 0l4 3.917969c.398438.382813.40625 1.015625.019532 1.414063-.382813.394531-1.015625.402343-1.414063.019531L8 7.394531l-3.300781 3.242188c-.398438.382812-1.03125.375-1.417969-.019531-.382812-.398438-.375-1.03125.019531-1.414063m0 0"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/edit-undo-symbolic.svg
export function AdwBackIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M5 2c-.265625 0-.519531.105469-.707031.292969l-4 4c-.390625.390625-.390625 1.023437 0 1.414062l4 4c.390625.390625 1.023437.390625 1.414062 0s.390625-1.023437 0-1.414062L3.414062 8H12c1.117188 0 2 .882812 2 2s-.882812 2-2 2c-.550781 0-1 .449219-1 1s.449219 1 1 1c2.199219 0 4-1.800781 4-4s-1.800781-4-4-4H3.414062l2.292969-2.292969c.390625-.390625.390625-1.023437 0-1.414062C5.519531 2.105469 5.265625 2 5 2m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/ui/window-close-symbolic.svg
export function AdwCloseIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M4 4h1.03125c.253906.011719.511719.128906.6875.3125L8 6.59375l2.3125-2.28125c.265625-.230469.445312-.304688.6875-.3125h1v1c0 .285156-.035156.550781-.25.75L9.46875 8.03125l2.25 2.25c.1875.1875.28125.453125.28125.71875v1h-1c-.265625 0-.53125-.09375-.71875-.28125L8 9.4375l-2.28125 2.28125C5.53125 11.90625 5.265625 12 5 12H4v-1c0-.265625.09375-.53125.28125-.71875l2.28125-2.25L4.28125 5.75C4.070312 5.554688 3.976562 5.28125 4 5zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/edit-clear-symbolic.svg
export function AdwClearIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7 2c-.832031 0-1.558594.34375-2.292969.78125S3.242188 3.785156 2.578125 4.378906c-.660156.597656-1.253906 1.222656-1.707031 1.796875-.226563.289063-.417969.5625-.570313.835938C.148438 7.289062 0 7.542969 0 8s.148438.710938.300781.984375c.152344.277344.34375.550781.570313.835937.453125.578126 1.046875 1.203126 1.707031 1.796876.664063.597656 1.394531 1.164062 2.128906 1.601562S6.167969 14 7 14h6c1.644531 0 3-1.355469 3-3V5c0-1.644531-1.355469-3-3-3zm1 3c.265625 0 .519531.105469.707031.292969L10 6.585938l1.292969-1.292969C11.480469 5.105469 11.734375 5 12 5s.519531.105469.707031.292969c.390625.390625.390625 1.023437 0 1.414062L11.414062 8l1.292969 1.292969c.390625.390625.390625 1.023437 0 1.414062s-1.023437.390625-1.414062 0L10 9.414062l-1.292969 1.292969c-.390625.390625-1.023437.390625-1.414062 0s-.390625-1.023437 0-1.414062L8.585938 8 7.292969 6.707031c-.390625-.390625-.390625-1.023437 0-1.414062C7.480469 5.105469 7.734375 5 8 5m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/list-add-symbolic.svg
export function AdwAddIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path d="M7 1v6H1v2h6v6h2V9h6V7H9V1zm0 0" fill="currentColor" />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/list-remove-symbolic.svg
export function AdwMinusIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path d="m1 7h14v2h-14z" fill="currentColor" />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/document-edit-symbolic.svg
export function AdwEditIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M12.277344.832031c-.578125.007813-1.167969.230469-1.691406.753907l-9 9C1.210938 10.960938 1 11.46875 1 12v3h3c.53125 0 1.039062-.210938 1.414062-.585938l9-9C16.203125 3.625 14.496094 1.023438 12.523438.84375c-.082032-.011719-.164063-.011719-.246094-.011719M10.5 4.4375 11.5625 5.5 4.5 12.5625 3.4375 11.5zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/view-more-symbolic.svg
export function AdwMoreIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7.996094 0c-1.105469 0-2 .894531-2 2s.894531 2 2 2c1.101562 0 2-.894531 2-2s-.898438-2-2-2m0 6c-1.105469 0-2 .894531-2 2s.894531 2 2 2c1.101562 0 2-.894531 2-2s-.898438-2-2-2m0 6c-1.105469 0-2 .894531-2 2s.894531 2 2 2c1.101562 0 2-.894531 2-2s-.898438-2-2-2m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/view-more-horizontal-symbolic.svg
export function AdwMoreHorizontalIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M2 6.007812c-1.105469 0-2 .894532-2 2 0 1.101563.894531 2 2 2s2-.898437 2-2c0-1.105468-.894531-2-2-2m6 0c-1.105469 0-2 .894532-2 2 0 1.101563.894531 2 2 2s2-.898437 2-2c0-1.105468-.894531-2-2-2m6 0c-1.105469 0-2 .894532-2 2 0 1.101563.894531 2 2 2s2-.898437 2-2c0-1.105468-.894531-2-2-2m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/view-refresh-symbolic.svg
export function AdwRefreshIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7.40625 1c-.613281.007812-1.234375.089844-1.847656.253906C2.285156 2.132812 0 5.109375 0 8.5s2.285156 6.367188 5.558594 7.242188c3.273437.878906 6.742187-.558594 8.4375-3.492188.277344-.480469.109375-1.089844-.367188-1.367188-.476562-.273437-1.089844-.109374-1.367187.367188-1.246094 2.160156-3.777344 3.207031-6.1875 2.5625C3.667969 13.167969 2 10.992188 2 8.5c0-2.496094 1.667969-4.667969 4.074219-5.3125 2.410156-.644531 4.941406.402344 6.1875 2.5625.058593.085938.125.164062.203125.226562l-.019532.015626L12.4375 6H11c-.550781 0-1 .449219-1 1 0 0 0 1 1 1h5V3s.003906-1-1-1c-.550781 0-1 .449219-1 1v1.6875l-.015625.011719-.011719.011719c-1.277344-2.179688-3.53125-3.519532-5.953125-3.691407C7.816406 1.003906 7.613281 1 7.40625 1m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/object-select-symbolic.svg
export function AdwCheckIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M13.753906 4.660156c.175782-.199218.261719-.460937.246094-.726562-.019531-.265625-.140625-.511719-.339844-.6875-.199218-.175782-.460937-.261719-.726562-.246094-.265625.019531-.511719.140625-.6875.339844l-6.296875 7.195312-2.242188-2.242187c-.390625-.390625-1.023437-.390625-1.414062 0C2.105469 8.480469 2 8.734375 2 9s.105469.519531.292969.707031l3 3c.195312.195313.464843.304688.738281.292969.277344-.007812.539062-.132812.722656-.339844zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/circle-check.svg
export function AdwCheckCircleIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 5 8 L 7.40963 10.2926 L 11.2731 6.3121"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 15 8 C 15 11.866, 11.866 15, 8 15 C 4.13401 15, 1 11.866, 1 8 C 1 4.13401, 4.13401 1, 8 1 C 11.866 1, 15 4.13401, 15 8 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/edit-copy-symbolic.svg
export function AdwCopyIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M0 3c0-1.644531 1.355469-3 3-3h5c1.644531 0 3 1.355469 3 3 0 .550781-.449219 1-1 1s-1-.449219-1-1c0-.570312-.429688-1-1-1H3c-.570312 0-1 .429688-1 1v5c0 .570312.429688 1 1 1 .550781 0 1 .449219 1 1s-.449219 1-1 1c-1.644531 0-3-1.355469-3-3zm5 5c0-1.644531 1.355469-3 3-3h5c1.644531 0 3 1.355469 3 3v5c0 1.644531-1.355469 3-3 3H8c-1.644531 0-3-1.355469-3-3zm2 0v5c0 .570312.429688 1 1 1h5c.570312 0 1-.429688 1-1V8c0-.570312-.429688-1-1-1H8c-.570312 0-1 .429688-1 1m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/insert-link-symbolic.svg
export function AdwLinkIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 15.9805"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M5 11.976562v1h.007812c-.003906.261719.101563.515626.285157.707032l2 1.996094c.390625.390624 1.023437.390624 1.414062 0l2-1.996094c.1875-.191406.289063-.445313.289063-.707032H11v-1zm0 0"
        fill="currentColor"
      />
      <path
        d="M7 1.972656c-1.296875 0-2.40625.839844-2.824219 2h7.652344c-.417969-1.160156-1.53125-2-2.828125-2zm-5.996094 3c-.558594 0-1.003906.445313-1.003906 1 0 .554688.445312 1 1.003906 1H6c.554688 0 1-.445312 1-1 0-.554687-.445312-1-1-1zm9 0c-.558594 0-1.003906.445313-1.003906 1 0 .554688.445312 1 1.003906 1H15c.554688 0 1-.445312 1-1 0-.554687-.445312-1-1-1zm-5.828125 3C4.589844 9.132812 5.703125 9.96875 7 9.96875h2c1.296875 0 2.414062-.835938 2.828125-1.996094H9.035156c-.011718 0-.023437.003906-.035156.003906H7c-.011719 0-.023438-.003906-.035156-.003906zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/external-link.svg
export function AdwExternalLinkIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 10 1 L 15 1 L 15 6 M 8 8 L 15 1 M 7 3 L 3 3 C 1.89543045 3, 1 3.89543056, 1 5 L 1 13 C 1 14.1045694, 1.89543045 15, 3 15 L 11 15 C 12.1045694 15, 13 14.1045694, 13 13 L 13 9"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/view-fullscreen-symbolic.svg
export function AdwFullscreenIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M1 9c-.550781 0-1 .449219-1 1v6h6c.550781 0 1-.449219 1-1s-.449219-1-1-1H3.414062l3.292969-3.292969c.390625-.390625.390625-1.023437 0-1.414062C6.519531 9.105469 6.265625 9 6 9s-.519531.105469-.707031.292969L2 12.585938V10c0-.550781-.449219-1-1-1m0 0"
        fill="currentColor"
      />
      <path
        d="M15 7c.550781 0 1-.449219 1-1V0h-6c-.550781 0-1 .449219-1 1s.449219 1 1 1h2.585938L9.292969 5.292969c-.390625.390625-.390625 1.023437 0 1.414062C9.480469 6.894531 9.734375 7 10 7s.519531-.105469.707031-.292969L14 3.414062V6c0 .550781.449219 1 1 1m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/view-grid-symbolic.svg
export function AdwGridIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M2 1c-.554688 0-1 .445312-1 1v4c0 .554688.445312 1 1 1h4c.554688 0 1-.445312 1-1V2c0-.554688-.445312-1-1-1zm8 0c-.554688 0-1 .445312-1 1v4c0 .554688.445312 1 1 1h4c.554688 0 1-.445312 1-1V2c0-.554688-.445312-1-1-1zM2 9c-.554688 0-1 .445312-1 1v4c0 .554688.445312 1 1 1h4c.554688 0 1-.445312 1-1v-4c0-.554688-.445312-1-1-1zm8 0c-.554688 0-1 .445312-1 1v4c0 .554688.445312 1 1 1h4c.554688 0 1-.445312 1-1v-4c0-.554688-.445312-1-1-1zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/view-list-bullet-symbolic.svg
export function AdwListIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M2.5 2.007812s-.5.222657-.5.5v.988282c0 .273437.5.5.5.5h1s.5-.226563.5-.5v-.988282c0-.277343-.5-.5-.5-.5zm4 0c-.277344 0-.5.222657-.5.5v.988282c0 .273437.222656.5.5.5h8c.277344 0 .5-.226563.5-.5v-.988282c0-.277343-.222656-.5-.5-.5zm-4 5s-.5.222657-.5.5v.988282c0 .273437.5.5.5.5h1s.5-.226563.5-.5v-.988282c0-.277343-.5-.5-.5-.5zm4 0s-.5.222657-.5.5v.988282c0 .273437.222656.5.5.5h8c.277344 0 .5-.226563.5-.5v-.988282c0-.277343-.5-.5-.5-.5zm-4 5c-.277344 0-.5.222657-.5.5v.988282c0 .273437.5.5.5.5h1s.5-.226563.5-.5v-.988282c0-.277343-.222656-.5-.5-.5zm4 0c-.277344 0-.5.222657-.5.5v.988282c0 .273437.222656.5.5.5h8c.277344 0 .5-.226563.5-.5v-.988282c0-.277343-.222656-.5-.5-.5zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/view-sort-descending-symbolic.svg
export function AdwSortIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M3 0c-.550781 0-1 .449219-1 1v11H0v1h.007813c-.003907.265625.101562.519531.285156.707031l2 2c.390625.390625 1.023437.390625 1.414062 0l2-2c.183594-.1875.289063-.441406.289063-.707031H6v-1H4V1c0-.550781-.449219-1-1-1m0 0"
        fill="currentColor"
      />
      <path
        d="M6.5 10c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5h5c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5zm0-3c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5h7c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5zm0-3c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5h9c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/appearance.svg
export function AdwAppearanceIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 4 15 L 12 15 M 15 6 L 15 11 C 15 12.1079998, 14.1079998 13, 13 13 L 3 13 C 1.89199996 13, 1 12.1079998, 1 11 L 1 4 C 1 2.89199996, 1.89199996 2, 3 2 L 7 2"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 12 7 C 12 8.65685463, 10.6568546 10, 9 10 L 6 10 L 6 7 C 6 5.34314585, 7.34314585 4, 9 4 C 10.6568546 4, 12 5.34314585, 12 7 Z M 15 1 L 11.1213207 4.87867975"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: icon-development-kit/drive-harddisk.svg
export function AdwStorageIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 2 13 L 2 3 C 2 1.89999998, 2.9000001 1, 4 1 L 12 1 C 13.1045694 1, 14 1.89543045, 14 3 L 14 13 C 14 14.1045694, 13.1045694 15, 12 15 L 4 15 C 2.89543056 15, 2 14.1045694, 2 13 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 5.53448296 10 L 8 10 C 6.34314585 10, 5 8.65685463, 5 7 L 5 9.46551704 C 5 9.76070404, 5.23929596 10, 5.53448296 10 Z M 11 7 C 11 8.65685463, 9.65685463 10, 8 10 C 6.34314585 10, 5 8.65685463, 5 7 C 5 5.34314585, 6.34314585 4, 8 4 C 9.65685463 4, 11 5.34314585, 11 7 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 14 10.75 C 14 11.8545694, 13.1045694 12.75, 12 12.75 L 4 12.75 C 2.89543056 12.75, 2 11.8545694, 2 10.75"
        fill="none"
        stroke="currentColor"
        strokeWidth={0.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/dialog-information-symbolic.svg
export function AdwAboutIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7.996094 0C5.160156 0 2.703125 2 2.125 4.777344 1.597656 7.3125 2.8125 9.8125 5 11.105469V12c0 .554688.449219 1 1 1h4c.550781 0 1-.445312 1-1l.003906-.898438c2.179688-1.292968 3.398438-3.796874 2.867188-6.332031C13.289062 1.996094 10.832031 0 7.996094 0m0 2c1.898437 0 3.527344 1.320312 3.917968 3.179688.390626 1.863281-.570312 3.726562-2.3125 4.488281-.363281.15625-.597656.515625-.601562.914062V11H7v-.417969c-.003906-.398437-.238281-.753906-.601562-.914062-1.742188-.761719-2.703126-2.625-2.316407-4.484375S6.097656 2 7.996094 2M6 14v1c0 .554688.445312 1 1 1h2c.554688 0 1-.445312 1-1v-1zm0 0"
        fill="currentColor"
      />
      <path
        d="M6.644531 6.144531c-.195312.195313-.195312.515625 0 .707031l1 1c.195313.195313.511719.195313.707031 0l1-1c.195313-.191406.195313-.511718 0-.707031-.195312-.191406-.511718-.191406-.707031 0l-.648437.648438-.644532-.648438c-.195312-.191406-.511718-.191406-.707031 0m0 0"
        fillOpacity={0.34902}
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/dialog-warning-symbolic.svg
export function AdwWarningIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7.90625.09375C7.378906.066406 6.867188.375 6.46875 1.0625l-6.25 11.59375C-.316406 13.621094.265625 15 1.3125 15h13.15625c.980469 0 1.902344-1.160156 1.21875-2.34375L9.375 1.125C8.976562.480469 8.433594.121094 7.90625.09375M9 4v5c.007812.527344-.472656 1-1 1s-1.007812-.472656-1-1V4zm-1 7c.550781 0 1 .449219 1 1s-.449219 1-1 1-1-.449219-1-1 .449219-1 1-1m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/devices/audio-headphones-symbolic.svg
export function AdwPlaybackSettingsIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M8 0C6.769531 0 5.5625.324219 4.5.9375 2.335938 2.1875 1 4.5 1 7v6s0 2 2 2h1c.554688 0 1-.445312 1-1v-4c0-.554688-.5-1-1-1 0 0-1 0-1-1V7c0-1.785156.953125-3.4375 2.5-4.332031 1.546875-.890625 3.453125-.890625 5 0C12.046875 3.5625 13 5.214844 13 7v1c0 1-1 1-1 1-.5 0-1 .445312-1 1v4c0 .554688.445312 1 1 1h1c2 0 2-2 2-2V7c0-2.5-1.335938-4.8125-3.5-6.0625C10.4375.324219 9.230469 0 8 0m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/devices/input-keyboard-symbolic.svg
export function AdwKeyboardIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M2.5 2C1.132812 2 0 3.132812 0 4.5v7C0 12.867188 1.132812 14 2.5 14h11c1.367188 0 2.5-1.132812 2.5-2.5v-7C16 3.132812 14.867188 2 13.5 2zm0 2h1c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-1c0-.242188.171875-.445312.398438-.488281C2.429688 4.003906 2.464844 4 2.5 4m3 0h1c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5m3 0h1c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5m3 0h1c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5m-8 3h1c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5m3 0h1c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5m3 0h1c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5m3 0h1c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5m-10 3h1c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5m3 0h4c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-4c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5m6 0h1c.277344 0 .5.222656.5.5v1c0 .277344-.222656.5-.5.5h-1c-.277344 0-.5-.222656-.5-.5v-1c0-.277344.222656-.5.5-.5m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/external-display.svg
export function AdwOverlayIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 10 11 L 10 14 M 1 14 L 6 14 M 6 5 L 3 5 L 3 14 M 9 2 L 13 2 C 14.1045694 2, 15 2.89543056, 15 4 L 15 9 C 15 10.1045694, 14.1045694 11, 13 11 L 9 11 L 9 14 L 12 14"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeDasharray="none"
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/places/user-trash-symbolic.svg
export function AdwTrashIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M6.5 0C5.121094 0 4 1.121094 4 2.5V3H1c-.550781 0-1 .449219-1 1s.449219 1 1 1h1v8c0 1.65625 1.34375 3 3 3h6c1.65625 0 3-1.34375 3-3V5h1c.550781 0 1-.449219 1-1s-.449219-1-1-1h-3.023438v-.5c0-1.378906-1.117187-2.5-2.5-2.5zm0 2h2.976562c.289063 0 .5.210938.5.5V3H6v-.5c0-.289062.210938-.5.5-.5M4 5h8v8c0 .5625-.4375 1-1 1H5c-.5625 0-1-.4375-1-1zm0 0"
        fill="currentColor"
      />
      <path
        d="M7 7v5c0 .277344-.222656.5-.5.5S6 12.277344 6 12V7c0-.277344.222656-.5.5-.5s.5.222656.5.5m0 0"
        fill="currentColor"
      />
      <path
        d="M10 7v5c0 .277344-.222656.5-.5.5S9 12.277344 9 12V7c0-.277344.222656-.5.5-.5s.5.222656.5.5m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/places/user-bookmarks-symbolic.svg
export function AdwBookmarkIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M4.96875.003906c-1.332031 0-2.273438.816406-2.644531 1.554688-.371094.738281-.355469 1.445312-.355469 1.445312L2 15.476562l5.996094-2.402343L14 15.476562 13.96875 3c0-.003906.011719-.707031-.355469-1.441406-.371093-.738282-1.3125-1.554688-2.644531-1.554688zm0 2h6c.695312.011719 1.003906.367188 1 1l.023438 9.519532-3.996094-1.601563-4.003906 1.601563L3.96875 3c-.007812-.648438.398438-.996094 1-.996094m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/trophy.svg
export function AdwTrophyIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 12 8 L 12.6011 7.79963 A 3.50834 3.50834 125.783 0 0 15 4.47133 L 15 2 L 12 2 L 12 2 M 3 15 L 13 15 M 8 12 L 8 15 M 4 8 L 3.3989 7.79963 A 3.50834 3.50834 0 0 1 1 4.47133 L 1 2 L 4 2 L 4 2 M 12 1 L 12 7.49283 A 4.05668 4.05668 0 0 1 9.75752 11.1212 L 8 12 L 6.24248 11.1212 A 4.05668 4.05668 0 0 1 4 7.49283 L 4 1 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/document-open-symbolic.svg
export function AdwFolderOpenIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M3 1C1.355469 1 0 2.355469 0 4v8c0 1.644531 1.355469 3 3 3h8.882812c.832032 0 1.578126-.402344 2.054688-.9375.472656-.53125.738281-1.167969.910156-1.800781l.972656-2.609375C16.210938 8.203125 15.726562 7 15 6.484375c-.484375-.34375-.714844-.292969-1-.324219V5c0-.855469-.558594-1.589844-1.09375-1.828125-.417969-.1875-.808594-.183594-.953125-.171875H8.414062L6.707031 1.292969C6.519531 1.105469 6.265625 1 6 1zm0 2h2.585938l1.707031 1.707031C7.480469 4.894531 7.734375 5 8 5h4v1H7h.039062c-.914062-.039062-1.746093.394531-2.1875.96875C4.136719 8.195312 3.691406 9.25 3.050781 10.6875c-.171875.527344.113281 1.09375.636719 1.265625.527344.167969 1.09375-.117187 1.261719-.640625.488281-1.011719.921875-1.816406 1.339843-2.808594C6.5 8 6.992188 8.011719 7.1875 8H13c1 0 1.046875.703125.886719 1.128906l-.96875 2.609375c-.121094.4375-.300781.800781-.476563.996094-.175781.199219-.285156.265625-.558594.265625H3c-.570312 0-1-.429688-1-1V4c0-.570312.46875-.792969 1-1m9.105469 1.996094h.003906V5h.003906l-.003906.003906h-.003906V5h-.015625l-.003906-.003906zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/actions/folder-new-symbolic.svg
export function AdwFolderNewIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M3 1C1.355469 1 0 2.355469 0 4v8c0 1.644531 1.355469 3 3 3h3c.550781 0 1-.449219 1-1s-.449219-1-1-1H3c-.5625 0-1-.4375-1-1V5h11c.5625 0 1 .4375 1 1v1c0 .550781.449219 1 1 1s1-.449219 1-1V6c0-1.644531-1.355469-3-3-3H9.414062L7.707031 1.292969C7.519531 1.105469 7.265625 1 7 1zm0 2h3.585938l1 1H2c0-.5625.4375-1 1-1m8 5v3H8v2h3v3h2v-3h3v-2h-3V8zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/folder-plus.svg
export function AdwFolderPlusIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 9 12 L 15 12 M 12 9 L 12 15 M 6 14 L 3 14 C 1.89543045 14, 1 13.1045694, 1 12 L 1 4 C 1 2.89543056, 1.89543045 2, 3 2 L 7 2 L 9 4 L 13 4 C 14.1045694 4, 15 4.89543056, 15 6 L 15 7"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/places/folder-download-symbolic.svg
export function AdwDownloadIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M7.984375 0c-.550781 0-1 .449219-1 1v8.585938L4.691406 7.292969C4.503906 7.105469 4.25 7 3.984375 7s-.519531.105469-.707031.292969c-.390625.390625-.390625 1.023437 0 1.414062l4 4c.390625.390625 1.023437.390625 1.414062 0l4-4c.390625-.390625.390625-1.023437 0-1.414062s-1.023437-.390625-1.414062 0L8.984375 9.585938V1c0-.550781-.449219-1-1-1m-6 14v2h12v-2zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/upload.svg
export function AdwUploadIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 11 15 L 12 15 C 13.1045694 15, 14 14.1045694, 14 13 L 14 6 C 14 5.35971069, 13.7456474 4.74564648, 13.2928934 4.29289341 L 11.7071066 2.70710683 C 11.2543535 2.254354, 10.6402893 2, 10 2 L 4 2 C 2.89543056 2, 2 2.89543056, 2 4 L 2 13 C 2 14.1045694, 2.89543056 15, 4 15 L 5 15 M 5 11 L 8 8 L 11 11 M 8 15 L 8 8"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="none"
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/places/folder-documents-symbolic.svg
export function AdwDocumentIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M4.96875 1.003906c-1.644531 0-3 1.355469-3 3v9c0 1.644532 1.355469 3 3 3h6c1.644531 0 3-1.355468 3-3v-7.5c0-.265625-.105469-.519531-.292969-.707031l-3.5-3.5c-.1875-.1875-.441406-.292969-.707031-.292969zm0 2h4v1.5q0 1.5 1.5 1.5h1.5v7c0 .570313-.429688 1-1 1h-6c-.570312 0-1-.429687-1-1v-9c0-.570312.429688-1 1-1m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/bug.svg
export function AdwBugIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="m 11,1 v 0.27238 c -6e-6,0.6951348 -0.563525,1.25865 -1.25866,1.25865 H 9.73844 M 4.99362,1 v 0.27238 c 5.5e-6,0.6951348 0.5635252,1.25865 1.25866,1.25865 h 0.0029 M 10.9936,5 H 4.99362 m 3,-3.02069 c -1.662,0 -3,1.338 -3,3 V 12 c 0,1.662 1.338,3 3,3 1.662,0 2.99998,-1.338 2.99998,-3 V 4.97931 c 0,-1.662 -1.33798,-3 -2.99998,-3 z M 13.9936,13 c 0,-0.552285 -0.447715,-1 -1,-1 h -2 m 3,-3 h -3 m 3,-4 c 0,0.5522847 -0.447715,1 -1,1 h -2 m -8.99998,7 c 0,-0.552285 0.4477153,-1 1,-1 h 2 m -3,-3 h 3 m -3,-4 c 0,0.5522847 0.4477153,1 1,1 h 2"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: icon-development-kit/shield-check.svg
export function AdwShieldIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 2 3 L 2 9 C 2 12.3137083, 4.68629169 15, 8 15 C 11.3137083 15, 14 12.3137083, 14 9 L 14 3 L 8 1 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 6 8 L 8 10 L 11 6"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: icon-development-kit/globe.svg
export function AdwGlobeIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <circle
        cx={8}
        cy={8}
        r={7}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
      <path
        d="M 11.5181637 7.99091721 C 11.5181637 11.8619251, 9.94436646 14.9999981, 8.00298786 14.999999 C 6.06160927 14.999999, 4.48781109 11.8619261, 4.48781109 7.99091721 C 4.48781109 4.11990833, 6.06160927 0.981835246, 8.00298786 0.981835425 C 9.9443655 0.981836319, 11.5181637 4.11990881, 11.5181637 7.99091721 Z M 13.7902737 4.0481348 C 12.286911 4.98681784, 10.2054319 5.51990986, 8.02674103 5.52424479 C 5.84804964 5.52858019, 3.76063061 5.0037837, 2.24675941 4.07110405 M 13.7902737 11.9768496 C 12.286911 11.038167, 10.2054319 10.5050755, 8.02674103 10.5007401 C 5.84805012 10.4964399, 3.76063108 11.0212021, 2.24675894 11.9538813"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeDasharray="none"
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: icon-development-kit/eye.svg
export function AdwEyeIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 6 8 C 6 9.10456944, 6.89543056 10, 8 10 C 9.10456944 10, 10 9.10456944, 10 8 C 10 6.89543056, 9.10456944 6, 8 6 C 6.89543056 6, 6 6.89543056, 6 8 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 1 8 L 3.57399988 5.05900002 C 4.69090891 3.78296852, 6.30419874 3.05107355, 8 3.05107355 C 9.69580078 3.05107355, 11.3090906 3.78296852, 12.4259996 5.05900002 L 15 8 L 12.4259996 10.941 C 11.3090906 12.2170315, 9.69580078 12.948926, 8 12.948926 C 6.30419874 12.948926, 4.69090891 12.2170315, 3.57399964 10.941 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Source: icon-development-kit/eye-closed.svg
export function AdwEyeOffIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 1 5.98248577 C 1 5.98248577, 4 10.9824858, 8 10.9824858 C 12 10.9824858, 15 5.98248577, 15 5.98248577"
        fill="none"
        fillRule="nonzero"
        fillOpacity={1}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
      <path
        d="M 0.955813289 9.07204819 L 2.30932546 7.74320078 M 1.93113303 11.0812073 L 3.6327641 9.06837463 M 3.97930431 12.817276 L 5.45094347 10.317028 M 6.72970581 13.4804935 L 7.29131937 10.9160051 M 9.81171608 13.5 L 9.10663605 10.8505888 M 12.367054 12.6222124 L 10.8052731 10.1870708 M 14 10.9824858 L 12.3652458 9.0666132 M 15 8.98248577 L 13.7168751 7.70686436"
        fill="none"
        fillRule="nonzero"
        fillOpacity={0}
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeDasharray="none"
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/devices/network-wireless-symbolic.svg
export function AdwWifiIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M8 1.992188c-2.617188 0-5.238281.933593-7.195312 2.808593l-.496094.480469c-.398438.378906-.410156 1.011719-.03125 1.410156.382812.398438 1.015625.410156 1.414062.03125l.5-.476562c3.085938-2.957032 8.53125-2.957032 11.617188 0l.5.476562c.398437.378906 1.03125.367188 1.414062-.03125.378906-.398437.367188-1.03125-.03125-1.410156l-.496094-.484375C13.238281 2.925781 10.617188 1.992188 8 1.992188M7.96875 6c-1.570312.011719-3.128906.628906-4.207031 1.8125l-.5.550781c-.179688.195313-.277344.453125-.261719.71875.011719.265625.128906.515625.328125.695313.195313.179687.453125.273437.71875.257812.265625-.011718.515625-.128906.695313-.328125l.496093-.546875c1.277344-1.402344 4.160157-1.496094 5.523438.003906l.5.542969c.175781.199219.425781.316407.691406.328125.265625.015625.523437-.078125.722656-.257812.195313-.179688.3125-.429688.324219-.695313.011719-.261719-.082031-.523437-.261719-.71875l-.5-.546875C11.117188 6.582031 9.535156 5.988281 7.96875 6M8 10c-.511719 0-1.023438.195312-1.414062.585938-.78125.78125-.78125 2.046874 0 2.828124s2.046874.78125 2.828124 0 .78125-2.046874 0-2.828124C9.023438 10.195312 8.511719 10 8 10m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/network-offline-symbolic.svg
export function AdwWifiOffIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M12 1c-.265625 0-.519531.105469-.707031.292969-.390625.390625-.390625 1.023437 0 1.414062L12.585938 4H5c-.550781 0-1 .449219-1 1s.449219 1 1 1h7.585938l-1.292969 1.292969c-.390625.390625-.390625 1.023437 0 1.414062s1.023437.390625 1.414062 0l3-3c.390625-.390625.390625-1.023437 0-1.414062l-3-3C12.519531 1.105469 12.265625 1 12 1M4 7c-.257812 0-.511719.097656-.707031.292969l-3 3c-.390625.390625-.390625 1.023437 0 1.414062l3 3C3.480469 14.894531 3.734375 15 4 15s.519531-.105469.707031-.292969c.390625-.390625.390625-1.023437 0-1.414062L3.414062 12H9v-2H3.414062l1.292969-1.292969c.390625-.390625.390625-1.023437 0-1.414062C4.511719 7.097656 4.257812 7 4 7m0 0"
        fillOpacity={0.34902}
        fill="currentColor"
      />
      <path
        d="M15 10c.265625 0 .519531.105469.707031.292969.390625.390625.390625 1.023437 0 1.414062L14.414062 13l1.292969 1.292969c.390625.390625.390625 1.023437 0 1.414062s-1.023437.390625-1.414062 0L13 14.414062l-1.292969 1.292969c-.390625.390625-1.023437.390625-1.414062 0s-.390625-1.023437 0-1.414062L11.585938 13l-1.292969-1.292969c-.390625-.390625-.390625-1.023437 0-1.414062C10.480469 10.105469 10.734375 10 11 10s.519531.105469.707031.292969L13 11.585938l1.292969-1.292969C14.480469 10.105469 14.734375 10 15 10m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/places/network-server-symbolic.svg
export function AdwServerIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M4.007812 0C1.785156 0 0 1.785156 0 4.003906v2.976563c0 2.21875 1.785156 4.003906 4.007812 4.003906h2.980469v1.285156c-.289062.171875-.535156.414063-.707031.703125H2.996094c-.554688 0-1 .449219-1 1 0 .550782.445312 1 1 1h3.246094c.351562.640625 1.023437 1.035156 1.753906 1.039063.726562-.003907 1.398437-.398438 1.75-1.039063h3.261718c.550782 0 1-.449218 1-1 0-.550781-.449218-1-1-1H9.714844c-.175782-.289062-.421875-.53125-.714844-.703125v-1.285156h2.996094C14.214844 10.984375 16 9.199219 16 6.980469V4.003906C16 1.785156 14.214844 0 11.996094 0zm0 2h7.988282C13.121094 2 14 2.878906 14 4.003906v2.976563c0 1.125-.878906 2.003906-2.003906 2.003906H4.007812C2.878906 8.984375 2 8.105469 2 6.980469V4.003906C2 2.878906 2.878906 2 4.007812 2m3.988282 11C8.550781 13 9 13.449219 9 14.003906c0 .558594-.449219 1.007813-1.003906 1.007813-.558594 0-1.007813-.449219-1.007813-1.007813C6.988281 13.449219 7.4375 13 7.996094 13m0 0"
        fill="currentColor"
      />
      <path
        d="M5 4c.550781 0 1 .449219 1 1s-.449219 1-1 1-1-.449219-1-1 .449219-1 1-1m0 0"
        fill="currentColor"
      />
      <path
        d="M8 4c.550781 0 1 .449219 1 1s-.449219 1-1 1-1-.449219-1-1 .449219-1 1-1m0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: adwaita-icon-theme/status/avatar-default-symbolic.svg
export function AdwUserIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="currentColor"
      {...props}
    >
      <path
        d="M8 1C6.34375 1 5 2.34375 5 4s1.34375 3 3 3 3-1.34375 3-3-1.34375-3-3-3M6.5 8C4.007812 8 2 10.007812 2 12.5v.5c0 1.109375.890625 2 2 2h8c1.109375 0 2-.890625 2-2v-.5C14 10.007812 11.992188 8 9.5 8zm0 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Source: icon-development-kit/person-i.svg
export function AdwUserQuestionIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 11 11 L 5 11 C 2.79086 11, 1 12.7909, 1 15 M 12 5 C 12 7.20914, 10.2091 9, 8 9 C 5.79086 9, 4 7.20914, 4 5 C 4 2.79086, 5.79086 1, 8 1 C 10.2091 1, 12 2.79086, 12 5 Z M 15 8 L 15 7.99219 M 15 15 L 15 11"
        fill="none"
        fillRule="nonzero"
        fillOpacity={0}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeDasharray="none"
        strokeOpacity={1}
      />
    </svg>
  );
}

// Source: icon-development-kit/image.svg
export function AdwImageIcon({
  size,
  weight: _w,
  width,
  height,
  ...props
}: AdwIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size ?? width ?? 16}
      height={size ?? height ?? 16}
      fill="none"
      {...props}
    >
      <path
        d="M 7 6 C 7 6.55228472, 6.55228472 7, 6 7 C 5.44771528 7, 5 6.55228472, 5 6 C 5 5.44771528, 5.44771528 5, 6 5 C 6.55228472 5, 7 5.44771528, 7 6 Z M 4 11 L 5.25116301 9.74883747 C 5.67000294 9.32999706, 6.34431505 9.31502819, 6.7813282 9.71487045 C 6.98520041 9.88573265, 7.24992514 9.96608448, 7.51437426 9.93737221 C 7.77882338 9.90865898, 8.02013397 9.77336407, 8.18258476 9.56272793 L 8.81741524 8.80968666 C 8.99293327 8.60148525, 9.24769306 8.47639751, 9.51976013 8.46483231 C 9.7918272 8.45326614, 10.056283 8.556283, 10.2488375 8.74883747 L 12 10.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={1}
      />
      <path
        d="M 4 1 L 12 1 C 13.6568546 1, 15 2.34314585, 15 4 L 15 12 C 15 13.6568546, 13.6568546 15, 12 15 L 4 15 C 2.34314585 15, 1 13.6568546, 1 12 L 1 4 C 1 2.34314585, 2.34314585 1, 4 1 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeMiterlimit={4}
        strokeOpacity={1}
      />
    </svg>
  );
}

export function AdwVolumeIcon({
  level,
  muted = false,
  ...props
}: AdwIconProps & { level: number; muted?: boolean }) {
  if (muted || level <= 0) return <AdwVolumeMuteIcon {...props} />;
  if (level < 0.34) return <AdwVolumeLowIcon {...props} />;
  if (level < 0.68) return <AdwVolumeMediumIcon {...props} />;
  return <AdwVolumeHighIcon {...props} />;
}
