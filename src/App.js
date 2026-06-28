import "./App.css";
import musics from "./assets/musics";
import React from "react";
import {
  addClassList,
  currentNumberOfConsecutiveSet,
  generateRandomId,
  getNextSetData,
  getRandomMusic,
  getSecondToShow,
  getSetData,
  isIn3Seconds,
  isWithin3Seconds,
} from "./utils/countdownUtil";
import { Tooltip } from "react-tippy";
import "react-tippy/dist/tippy.css";
import useStayAwake from "use-stay-awake";
import party from "party-js";
function App() {
  const initCountDown = React.useMemo(
    () => ({
      duration: 60,
      currentValue: 0,
      percent: 0,
      isShow3Seconds: false,
      isPlaying: false,
      text: "Start",
    }),
    []
  );
  const initWorkoutData = React.useMemo(
    () => ({
      workoutDuration: initCountDown.duration,
      eachSetDuration: 40,
      numberOfConsecutiveSet: 2,
      relaxDuration: 30,
    }),
    [initCountDown.duration]
  );
  const [countdown, setCountdown] = React.useState(initCountDown);
  const [workoutData, setWorkoutData] = React.useState(initWorkoutData);
  const [forceChangeMusic, setForceChangeMusic] = React.useState(0);
  const intervalTotal = React.useRef(null);
  const musicWorkout = React.useRef(null);
  const musicReadyGo = React.useRef(null);
  const musicThreeCountToZero = React.useRef(null);
  const musicRoboticCountdown = React.useRef(null);
  const startButtonRef = React.useRef(null);
  const setsData = React.useRef([]);
  const countdownTimer = React.useRef(null);
  const confettiElement = React.useRef(null);
  const device = useStayAwake();
  const [, forceUpdate] = React.useState();

  const calculateSets = React.useCallback(() => {
    let result = [];
    let durationDown = Math.floor(workoutData.workoutDuration * 60);

    // first is relax
    durationDown -= workoutData.relaxDuration;
    result.push({
      status: "R",
      durationIncrement: workoutData.relaxDuration,
      durationASet: workoutData.relaxDuration,
      id: generateRandomId(),
    });
    while (durationDown > 0) {
      const lastDuration = result[result.length - 1].durationIncrement;
      const status = result[result.length - 1].status;

      if (status === "R") {
        let durationPush = workoutData.eachSetDuration;
        if (durationDown <= durationPush) {
          durationPush = durationDown;
          durationDown = 0;
        } else {
          durationDown -= workoutData.eachSetDuration;
        }
        result.push({
          status: "W",
          durationIncrement: lastDuration + durationPush,
          durationASet: durationPush,
          id: generateRandomId(),
        });
      } else {
        const currentNoConsecutiveSet = currentNumberOfConsecutiveSet(result);
        if (currentNoConsecutiveSet < workoutData.numberOfConsecutiveSet) {
          let durationPush = workoutData.eachSetDuration;
          if (durationDown <= durationPush) {
            durationPush = durationDown;
            durationDown = 0;
          } else {
            durationDown -= workoutData.eachSetDuration;
          }
          result.push({
            status: "W",
            durationIncrement: lastDuration + durationPush,
            durationASet: durationPush,
            id: generateRandomId(),
          });
        } else {
          let durationPush = workoutData.relaxDuration;
          if (durationDown <= durationPush) {
            durationPush = durationDown;
            durationDown = 0;
          } else {
            durationDown -= workoutData.relaxDuration;
          }
          result.push({
            status: "R",
            durationIncrement: lastDuration + durationPush,
            durationASet: durationPush,
            id: generateRandomId(),
          });
        }
      }
    }
    // // normalize data
    if (result[result.length - 1].status === "R") {
      result[result.length - 2].durationIncrement =
        result[result.length - 1].durationIncrement;
      result.pop(); // remove last element
    }
    const currentNoConsecutiveSet = currentNumberOfConsecutiveSet(result);

    if (currentNoConsecutiveSet !== 1) {
      result[result.length - currentNoConsecutiveSet].durationIncrement =
        result[result.length - 1].durationIncrement;
      for (let i = 0; i < currentNoConsecutiveSet - 1; i++) {
        result.pop();
      }
    }
    result[result.length - 1].status = "F";
    return result;
  }, [workoutData]);

  const secondToShow = React.useRef(calculateSets()[0].durationIncrement);
  const currentSetData = React.useRef(calculateSets()[0]);
  React.useEffect(() => {
    const curretMusic = musicWorkout.current;
    curretMusic.src = getRandomMusic(musics);
    if (countdown.isPlaying) {
      curretMusic.play();
    }
    const handleEnd = () => {
      curretMusic.src = getRandomMusic(musics);
      curretMusic.play();
    };
    curretMusic.addEventListener("ended", handleEnd);

    return () => {
      curretMusic.removeEventListener("ended", handleEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceChangeMusic]);

  const handleNextMusic = () => {
    setForceChangeMusic((pre) => pre + 1);
  };

  React.useEffect(() => {
    setsData.current = calculateSets();
    currentSetData.current = setsData.current[0];
    secondToShow.current = currentSetData.current.durationIncrement;
    forceUpdate({});
  }, [workoutData]);

  const hanleChangeWorkDuration = (e) => {
    const value = e.target.value;
    let valueSet;
    if (value < workoutData.workoutDuration) {
      valueSet = workoutData.workoutDuration - 5;
      if (valueSet <= 5) {
        valueSet = 5;
      }
      setWorkoutData((pre) => ({
        ...pre,
        workoutDuration: valueSet,
      }));
      setCountdown((pre) => ({ ...pre, duration: valueSet }));
    } else {
      valueSet = workoutData.workoutDuration + 5;
      if (valueSet <= 5) {
        valueSet = 5;
      }
      setWorkoutData((pre) => ({
        ...pre,
        workoutDuration: valueSet,
      }));
      setCountdown((pre) => ({ ...pre, duration: valueSet }));
    }
  };
  const hanleChangeEachSetDuration = (e) => {
    const value = e.target.value;
    let valueSet;
    if (value < workoutData.eachSetDuration) {
      valueSet = workoutData.eachSetDuration - 5;
      if (valueSet <= 5) {
        valueSet = 5;
      }
      setWorkoutData((pre) => ({
        ...pre,
        eachSetDuration: valueSet,
      }));
    } else {
      valueSet = workoutData.eachSetDuration + 5;
      if (valueSet <= 5) {
        valueSet = 5;
      }
      setWorkoutData((pre) => ({
        ...pre,
        eachSetDuration: valueSet,
      }));
    }
  };
  const hanleChangeNumberOfConsecutiveSet = (e) => {
    const value = e.target.value;
    let valueSet;
    if (value < workoutData.numberOfConsecutiveSet) {
      valueSet = workoutData.numberOfConsecutiveSet - 1;
      if (valueSet <= 0) {
        valueSet = 1;
      }
      setWorkoutData((pre) => ({
        ...pre,
        numberOfConsecutiveSet: valueSet,
      }));
    } else {
      valueSet = workoutData.numberOfConsecutiveSet + 1;
      if (valueSet <= 0) {
        valueSet = 1;
      }
      setWorkoutData((pre) => ({
        ...pre,
        numberOfConsecutiveSet: valueSet,
      }));
    }
  };
  const hanleChangeRelaxDuration = (e) => {
    const value = e.target.value;
    let valueSet;
    if (value < workoutData.relaxDuration) {
      valueSet = workoutData.relaxDuration - 5;
      if (valueSet <= 5) {
        valueSet = 5;
      }
      setWorkoutData((pre) => ({
        ...pre,
        relaxDuration: valueSet,
      }));
    } else {
      valueSet = workoutData.relaxDuration + 5;
      if (valueSet <= 5) {
        valueSet = 5;
      }
      setWorkoutData((pre) => ({
        ...pre,
        relaxDuration: valueSet,
      }));
    }
  };

  const handleStartWorkout = () => {
    setCountdown((pre) => {
      let text = "Start";
      if (!pre.isPlaying) {
        text = "Pause";
      }
      return {
        ...pre,
        text: text,
        isPlaying: !pre.isPlaying,
      };
    });
    if (countdown.isPlaying) {
      clearInterval(intervalTotal.current);
      musicWorkout.current.pause();
      device.allowSleeping();
      return;
    }
    device.preventSleeping();
    musicWorkout.current.play();
    intervalTotal.current = setInterval(nonDelayCountDown, 1000);
  };

  const nonDelayCountDown = () => {
    setCountdown((pre) => {
      if (pre.currentValue >= pre.duration * 60) {
        clearInterval(intervalTotal.current);
        musicWorkout.current.pause();
        secondToShow.current = 0;
        countdownTimer.current.classList.remove("ct-animate-blink");
        countdownTimer.current.classList.remove("border-red");
        let i = 0;
        confettiShow(confettiElement.current);
        const interval = setInterval(() => {
          i++;
          confettiShow(confettiElement.current);
          if (i == 20) {
            clearInterval(interval);
          }
        }, 2500);
        return {
          ...pre,
          isPlaying: false,
          text: "Start",
          percent: 100,
          currentValue: pre.duration * 60,
        };
      }
      const setData = getSetData(setsData.current, pre.currentValue + 1);

      let musicToPlay = musicThreeCountToZero.current;
      if (setData.status !== "F") {
        const nextSet = getNextSetData(setsData.current, setData);

        if (nextSet.status === "W") {
          musicToPlay = musicRoboticCountdown.current;
        }
      }

      if (currentSetData.current.id !== setData.id) {
        currentSetData.current = setData;
      }
      secondToShow.current = getSecondToShow(
        setsData.current,
        pre.currentValue + 1
      );
      const isIn3Second = isIn3Seconds(setData, pre.currentValue + 1);
      const isWithin3Second = isWithin3Seconds(setData, pre.currentValue + 1);
      if (isIn3Second && currentSetData.current.status !== "R") {
        musicToPlay.play();
      } else if (isIn3Second && currentSetData.current.status === "R") {
        musicReadyGo.current.play();
      }
      let isShow3Seconds = false;
      if (isWithin3Second) {
        addClassList(countdownTimer.current, [
          "border-red",
          "ct-animate-blink",
        ]);
        musicWorkout.current.volume = 0.5;
        isShow3Seconds = true;
      } else {
        countdownTimer.current.classList.remove("ct-animate-blink");
        countdownTimer.current.classList.remove("border-red");
        musicWorkout.current.volume = 1;
        isShow3Seconds = false;
      }
      return {
        ...pre,
        isShow3Seconds,
        currentValue: pre.currentValue + 1,
        percent: Math.floor((pre.currentValue / (pre.duration * 60)) * 100),
      };
    });
  };

  const handleResetWorkout = () => {
    clearInterval(intervalTotal.current);
    setCountdown((pre) => ({ ...initCountDown, duration: pre.duration }));
    musicWorkout.current.currentTime = 0;
    musicWorkout.current.pause();
    currentSetData.current = setsData.current[0];
    secondToShow.current = currentSetData.current.durationIncrement;
    musicWorkout.current.src = getRandomMusic(musics);
    countdownTimer.current.classList.remove("ct-animate-blink");
    countdownTimer.current.classList.remove("border-red");
    device.allowSleeping();
    handleNextMusic();
  };

  const confettiShow = (element) => {
    party.confetti(element, {
      count: party.variation.range(50, 100),
    });
    party.sparkles(element, {
      // Specify further (optional) configuration here.
      count: party.variation.range(10, 60),
      speed: party.variation.range(50, 300),
    });
  };

  React.useEffect(() => {
    // Function to handle keydown events
    const handleKeyDown = (event) => {
      if (event.key === " ") {
        event.preventDefault();
        startButtonRef.current.focus();
        handleStartWorkout();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [countdown.isPlaying]);
  return (
    <div className="App">
      {currentSetData.current.status === "R" && (
        <div className="cover-top">
          <span>RELAX</span>
        </div>
      )}
      <div className="config">
        <div className="each-config">
          <span>Thời lượng (min)</span>
          <span className="haicham">:</span>
          <input
            onChange={hanleChangeWorkDuration}
            type="number"
            value={workoutData.workoutDuration}
          />
        </div>
        <div className="each-config">
          <span>Thời gian mỗi bài tập (sec)</span>
          <span className="haicham">:</span>
          <input
            type="number"
            onChange={hanleChangeEachSetDuration}
            value={workoutData.eachSetDuration}
          />
        </div>
        <div className="each-config">
          <span>Số bài tập liên tiếp</span>
          <span className="haicham" ref={confettiElement}>
            :
          </span>
          <input
            type="number"
            onChange={hanleChangeNumberOfConsecutiveSet}
            value={workoutData.numberOfConsecutiveSet}
          />
        </div>
        <div className="each-config">
          <span>Thời gian nghỉ (sec)</span>
          <span className="haicham">:</span>
          <input
            onChange={hanleChangeRelaxDuration}
            type="number"
            value={workoutData.relaxDuration}
          />
        </div>
        <div className="btn-control">
          <button
            ref={startButtonRef}
            className="start-btn"
            onClick={handleStartWorkout}
          >
            {countdown.text}
          </button>
          <button className="reset-btn" onClick={handleResetWorkout}>
            Reset
          </button>
        </div>
      </div>
      <div style={{ marginTop: "35px" }}>
        <div className="progress-cover">
          <div className="progress">
            <span className="percent">{countdown.percent}%</span>
            <div className="music-group">
              <Tooltip title="Next music" position="top" arrow="true">
                <span onClick={handleNextMusic}>
                  <i className="fa-light fa-shuffle"></i>
                </span>
              </Tooltip>
            </div>
            <progress id="file" value={countdown.percent} max="100"></progress>
          </div>
          <span ref={countdownTimer} className="countdown-timer">
            {secondToShow.current}
          </span>
        </div>
      </div>
      <audio ref={musicWorkout} controls className="audio">
        <source src={musics.workout.readyGo} type="audio/mpeg" />
        Your browser does not support the audio tag.
      </audio>
      <audio ref={musicReadyGo} controls className="audio">
        <source src={musics.readyGo} type="audio/mpeg" />
        Your browser does not support the audio tag.
      </audio>
      <audio ref={musicRoboticCountdown} controls className="audio">
        <source src={musics.roboticCountdown} type="audio/mpeg" />
        Your browser does not support the audio tag.
      </audio>
      <audio ref={musicThreeCountToZero} controls className="audio">
        <source src={musics.threeCountToZero} type="audio/mpeg" />
        Your browser does not support the audio tag.
      </audio>
    </div>
  );
}

export default App;
