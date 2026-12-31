// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import type { Root } from 'react-dom/client';
import { renderAuthCallback } from '../src/authBootstrap';
it.each([{kind:'google' as const,value:{code:'synthetic'}},{kind:'proof' as const,value:'ok' as const}])('fails closed for $kind callbacks when Google sign-in is not enabled',async callback=>{
 const render=vi.fn();const fetch=vi.spyOn(globalThis,'fetch');
 try {
  renderAuthCallback({render} as unknown as Root,callback);
  await vi.waitFor(()=>expect(render).toHaveBeenCalledOnce());
  expect(render.mock.calls[0][0].props.result).toBe('error');
  expect(fetch).not.toHaveBeenCalled();
 }
 finally {fetch.mockRestore();}
});
