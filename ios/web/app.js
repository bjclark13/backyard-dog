{
  const BUZZ = {
    bark: 'light', good: 'light', thud: 'medium', great: 'success', angel: 'success',
    alarm: 'warning', bad: 'error', wipeout: 'error',
  };
  for (const [name, feel] of Object.entries(BUZZ)) {
    const play = SFX[name];
    SFX[name] = () => {
      webkit.messageHandlers.buzz.postMessage(feel);
      play();
    };
  }
}
