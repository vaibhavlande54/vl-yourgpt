// Recursive descent for an intentionally restricted arithmetic grammar.
// No eval(), function calls, properties or arbitrary code; bounded input.
export function calculate(source){if(typeof source!=='string'||source.length>200)throw Error('Enter an expression up to 200 characters.');const s=source.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/\s/g,'');if(!s||!/^[0-9.+\-*/%()^]+$/.test(s))throw Error('Only numbers and arithmetic operators are allowed.');let i=0,depth=0;const check=x=>{if(!Number.isFinite(x)||Math.abs(x)>1e15)throw Error('Result too large or undefined.');return x};
const peek=()=>s[i];function atom(){if(peek()==='('){if(++depth>30)throw Error('Too many nested parentheses.');i++;const n=expr();if(peek()!==')')throw Error('Missing closing parenthesis.');i++;depth--;return n;}const m=s.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);if(!m)throw Error('Expected a number.');i+=m[0].length;return check(Number(m[0]))}
function power(){let n=atom();if(peek()==='^'){i++;const exp=unary();if(Math.abs(exp)>100)throw Error('Exponent outside supported range.');n=check(n**exp)}return n}
function unary(){if(peek()==='+'){i++;return unary()}if(peek()==='-'){i++;return -unary()}return power()}
function term(){let n=unary();while(['*','/','%'].includes(peek())){const op=s[i++],r=unary();if((op==='/'||op==='%')&&r===0)throw Error('Cannot divide by zero.');n=check(op==='*'?n*r:op==='/'?n/r:n%r)}return n}
function expr(){let n=term();while(['+','-'].includes(peek())){const op=s[i++],r=term();n=check(op==='+'?n+r:n-r)}return n}
const out=expr();if(i!==s.length)throw Error('Unexpected input.');return Number(out.toPrecision(12));}
