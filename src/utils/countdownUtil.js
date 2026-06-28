export const currentNumberOfConsecutiveSet = (value) => {
  let count = 0;
  if (value.length === 0) {
    return count;
  }

  for (let i = value.length - 1; i >= 0; i--) {
    if (value[i]?.status === "W") {
      count++;
    } else {
      return count;
    }
  }
};
// return [0, n)
export const getRandomInt = (n) => {
  return Math.floor(Math.random() * n);
};
export const getSetData = (setsData, currentTime) => {
  for (let i = 0; i < setsData.length; i++) {
    const setData = setsData[i];

    if (currentTime <= setData.durationIncrement) {
      return setData;
    }
  }
};

export const getNextSetData = (setsData, currentSet) => {
  for (let i = 0; i < setsData.length; i++) {
    const setData = setsData[i];

    if (setData.id === currentSet.id) {
      return setsData[i + 1];
    }
  }
};

export const isIn3Seconds = (setData, currentTime) => {
  if (currentTime === setData.durationIncrement - 3) {
    return true;
  }
  return false;
};

export const isWithin3Seconds = (setData, currentTime) => {
  if (currentTime >= setData.durationIncrement - 3) {
    return true;
  }
  return false;
};
export const generateRandomId = (length = 10) => {
  return Math.random().toString(36).substr(2, length);
};
export const getRandomMusic = (musics) => {
  const maxNumberRan = Object.keys(musics.workout).length;
  const ranNumber = getRandomInt(maxNumberRan);
  return musics.workout[Object.keys(musics.workout)[ranNumber]];
};
export const addClassList = (element, classes) => {
  for (let i = 0; i < classes.length; i++) {
    if (!element.classList.contains(classes[i])) {
      element.classList.add(classes[i]);
    }
  }
};
export const getSecondToShow = (setsData, currentSecond) => {
  const currentSet = getSetData(setsData, currentSecond);
  return currentSet.durationIncrement - currentSecond;
};
