/**
 * Interactive diagram widgets supplied by the Academy team (ZIP packages),
 * mounted inside lessons as ungraded explorations beside the explanation.
 * Widget internals are kept as provided; only the page shell was removed so
 * they fit the lesson column.
 */
import TenFrameApp from './tenframe/TenFrameApp';
import BaseTenApp from './tenframe/BaseTenApp';
import NumberLineApp from './tenframe/NumberLineApp';
import PatternApp from './pattern/PatternApp';

export function ZipTenFrameWidget() {
  return <div className="zip-widget-frame"><TenFrameApp /></div>;
}

export function ZipBaseTenWidget() {
  return <div className="zip-widget-frame"><BaseTenApp /></div>;
}

export function ZipNumberLineWidget() {
  return <div className="zip-widget-frame"><NumberLineApp /></div>;
}

export function ZipPatternWidget() {
  return <div className="zip-widget-frame"><PatternApp /></div>;
}
