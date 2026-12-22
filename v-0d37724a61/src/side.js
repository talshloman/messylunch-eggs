// Which side of the screen the player's building is on: left as drawn, or the
// whole street mirrored. Only the picture, the drag and the buttons change: the
// game itself never knows, so results and friends on the other side are not affected.
// Kept apart from the records, because both games read and write it.
const KEY = 'egg-balcony:side';

export const side = { right: false };

function read() {
  try {
    side.right = localStorage.getItem(KEY) === 'right';
  } catch {
    /* blocked storage: the choice holds until the page closes */
  }
}

// Every button that changes the side. text(right): what it says.
export function sideButtons(buttons, text) {
  const show = () => {
    document.documentElement.classList.toggle('flip', side.right);
    for (const b of buttons) b.textContent = text(side.right);
  };
  for (const b of buttons) {
    b.addEventListener('click', () => {
      side.right = !side.right;
      try {
        localStorage.setItem(KEY, side.right ? 'right' : 'left');
      } catch {
        /* see above */
      }
      show();
    });
  }
  // Back from the other game, which may have changed it.
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    read();
    show();
  });
  read();
  show();
}
