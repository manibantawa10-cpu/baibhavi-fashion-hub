'use client';
export default function ErrorPage({reset}:{error:Error & {digest?:string};reset:()=>void}) {
  return <main style={{minHeight:'50vh',padding:40,textAlign:'center'}}><h1>Something went wrong</h1><p>Please try again.</p><button className="primary" onClick={reset}>Try again</button></main>;
}
