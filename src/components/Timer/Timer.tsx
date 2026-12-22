import {
    Play,
    Pause,
    RotateCcw,
    SkipForward,
    Dumbbell,
    Coffee,
    Clock,
    CheckCircle,
    Maximize,
    Minimize
} from "lucide-react";

import { useEffect, useRef, useState } from "react";

import type { TimerPhase } from "../../types/timer";

import RoundIndicator from "../RoundIndicator/RoundIndicator";

import "./Timer.css";

interface TimerProps {
    phase: TimerPhase;
    phaseLabel: string;
    secondsLeft: number;
    round: number;
    totalRounds: number;
    isRunning: boolean;
    onStart: () => void;
    onPause: () => void;
    onReset: () => void;
    onSkip: () => void;
    canStart: boolean;
}

const PHASE_COLORS: Record<TimerPhase, string> = {
    idle: "#038291",
    preparation: "#FFFF00",
    exercise: "#33ff00",
    rest: "#FF0000",
    finished: "#038291"
};

const PHASE_ICONS = {
    idle: <Clock size={20} />,
    preparation: <Clock size={20} />,
    exercise: <Dumbbell size={20} />,
    rest: <Coffee size={20} />,
    finished: <CheckCircle size={20} />
};

export default function Timer({
    phase,
    phaseLabel,
    secondsLeft,
    round,
    totalRounds,
    isRunning,
    onStart,
    onPause,
    onReset,
    onSkip,
    canStart
}: TimerProps) {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;

    const formattedTime = [
        minutes.toString().padStart(2, "0"),
        seconds.toString().padStart(2, "0")
    ].join(":");

    const color = PHASE_COLORS[phase];

    const timerRef = useRef<HTMLElement>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const handleFullscreenChange = () => {
        setIsFullscreen(document.fullscreenElement === timerRef.current);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, []);

    const toggleFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await timerRef.current?.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error("Não foi possível alternar a tela cheia:", error);
        }
    };

    return (
        <section
            ref={timerRef}
            className={`timer-card phase-${phase}`}
            style={{ "--phase-color": color } as React.CSSProperties}
        >
            <button
                className="fullscreen-button"
                onClick={toggleFullscreen}
                title={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
            >
                {isFullscreen ? (
                    <Minimize size={22} />
                ) : (
                    <Maximize size={22} />
                )}
            </button>
            <div className="timer-phase">
                <span className="phase-icon">{PHASE_ICONS[phase]}</span>

                <span>{phaseLabel}</span>
            </div>

            <div className="timer-time">
                {phase === "finished" ? (
                    <CheckCircle size={58} color={color} />
                ) : (
                    <>
                        <strong>{formattedTime}</strong>
                        <span>RESTANTE</span>
                    </>
                )}
            </div>

            <div className="timer-round">
                <span>ROUND</span>
                <strong>
                    {Math.min(round, totalRounds)}
                    <small> / {totalRounds}</small>
                </strong>
            </div>

            <RoundIndicator
                currentRound={phase === "finished" ? totalRounds + 1 : round}
                totalRounds={totalRounds}
            />

            <div className="timer-controls">
                <button
                    className="timer-button secondary"
                    onClick={onReset}
                    title="Reiniciar treino"
                >
                    <RotateCcw size={20} />
                </button>

                {isRunning ? (
                    <button className="timer-button primary" onClick={onPause}>
                        <Pause size={21} />
                        Pausar
                    </button>
                ) : (
                    <button
                        className="timer-button primary"
                        onClick={onStart}
                        disabled={!canStart || phase === "finished"}
                    >
                        <Play size={21} />
                        {phase === "idle" ? "Iniciar treino" : "Continuar"}
                    </button>
                )}

                <button
                    className="timer-button secondary"
                    onClick={onSkip}
                    disabled={!isRunning}
                    title="Pular fase"
                >
                    <SkipForward size={20} />
                </button>
            </div>
        </section>
    );
}
