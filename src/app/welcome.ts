import { Component } from '@angular/core';

@Component({
  selector: 'app-welcome',
  template: `
    <main class="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-slate-100">
      <div class="max-w-2xl text-center">
        <p class="mb-5 text-sm font-semibold tracking-[0.25em] text-cyan-300 uppercase">
          GreyMind v0.1
        </p>
        <h1 class="text-5xl font-bold tracking-tight sm:text-6xl">A home for what you learn.</h1>
        <p class="mt-6 text-lg leading-relaxed text-slate-300">
          Your personal knowledge base for Markdown learning notes is taking shape.
        </p>
        <p
          class="mt-8 inline-block rounded-full border border-cyan-400/40 bg-cyan-400/10 px-5 py-2 text-sm text-cyan-200"
        >
          Foundation ready
        </p>
      </div>
    </main>
  `,
})
export class Welcome {}
