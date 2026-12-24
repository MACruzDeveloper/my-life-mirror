/** Para lo que esté sonando en la página: dos músicas a la vez, nunca. */
export function pauseOtherAudio(except: HTMLAudioElement | null): void {
  for (const audio of document.querySelectorAll("audio")) if (audio !== except && !audio.paused) audio.pause();
}
