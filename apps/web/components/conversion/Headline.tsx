import { Fragment } from "react";

import { random } from "@/components/scene/math";

/** "Messy work in. Working software out." becomes two sentences. */
export function splitHeadline(headline: string) {
  const match = headline.trim().match(/^(.+?[.!?])\s+(\S.*)$/);
  return match ? { first: match[1], second: match[2] } : null;
}

/**
 * The headline acts out what it says: the first sentence is slightly out of
 * order, the second sits straight. Screen readers get the plain sentence.
 */
export function Headline({ text }: { text: string }) {
  const parts = splitHeadline(text);
  const className =
    "font-display text-[clamp(2.6rem,9.5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em] xl:text-[4.25rem] 2xl:text-[5rem]";
  if (!parts) return <h1 className={`text-balance ${className}`}>{text}</h1>;

  let letter = 0;
  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="block">
        {parts.first.split(" ").map((word, wordIndex) => (
          <Fragment key={wordIndex}>
            {/* Outside the word: a space at the end of one has no width. */}
            {wordIndex > 0 ? " " : null}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((character) => {
                const index = letter++;
                const angle = (random(index, 21) - 0.5) * 17;
                const lift = (random(index, 22) - 0.5) * 0.13;
                return (
                  <span
                    key={index}
                    className="headline-letter"
                    style={
                      {
                        "--angle": `${angle.toFixed(1)}deg`,
                        "--lift": `${lift.toFixed(3)}em`,
                        "--delay": `${index * 22}ms`,
                      } as React.CSSProperties
                    }
                  >
                    {character}
                  </span>
                );
              })}
            </span>
          </Fragment>
        ))}
      </span>
      <span aria-hidden="true" className="block text-balance">
        {parts.second}
      </span>
    </h1>
  );
}
