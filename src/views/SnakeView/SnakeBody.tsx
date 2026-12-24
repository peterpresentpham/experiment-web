import { useLayoutEffect, useRef } from 'react';
import { tickInterval } from 'src/services/snake/game.utils';
import { headAt, snakePath } from 'src/services/snake/path.utils';
import { useSnakeStore } from 'src/states/snake.state';
import { TSnakeDirection, TSnakePoint } from 'src/types/snake.type';

const ANGLES: Record<TSnakeDirection, number> = { right: 0, down: 90, left: 180, up: 270 };

const headTransform = ({ x, y }: TSnakePoint, direction: TSnakeDirection) =>
  `translate(${x + 0.5} ${y + 0.5}) rotate(${ANGLES[direction]})`;

/** The snake as one solid body. Between two ticks it is moved without rendering again. */
export default function SnakeBody() {
  const { snake, direction, score } = useSnakeStore((state) => state.game);
  const speed = useSnakeStore((state) => state.speed);
  const isPlaying = useSnakeStore((state) => state.status === 'playing');
  const body = useRef<SVGPathElement>(null);
  const head = useRef<SVGGElement>(null);
  const previous = useRef(snake);

  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = snake;
    const isStill = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isPlaying || isStill || before === snake) return;

    const tail = before.length === snake.length ? before[before.length - 1] : null;
    const duration = tickInterval(speed, score);
    let start: number | null = null;
    let frame = 0;
    function draw(t: number) {
      body.current?.setAttribute('d', snakePath(snake, tail, t));
      head.current?.setAttribute('transform', headTransform(headAt(snake, t), direction));
    }
    function step(now: number) {
      start ??= now;
      const t = Math.min((now - start) / duration, 1);
      draw(t);
      if (t < 1) frame = requestAnimationFrame(step);
    }
    draw(0);
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      draw(1);
    };
  }, [snake, direction, score, speed, isPlaying]);

  return (
    <>
      <path
        ref={body}
        data-testid="snake-body"
        data-length={snake.length}
        d={snakePath(snake, null, 1)}
        strokeWidth={0.78}
        className="fill-none stroke-success"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g ref={head} transform={headTransform(snake[0], direction)}>
        <circle r={0.46} className="fill-primary" />
        <circle cx={0.14} cy={-0.18} r={0.09} className="fill-primary-foreground" />
        <circle cx={0.14} cy={0.18} r={0.09} className="fill-primary-foreground" />
      </g>
    </>
  );
}
