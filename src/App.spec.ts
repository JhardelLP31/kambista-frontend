import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import App from './App.vue';

describe('App', () => {
  it('renders initial Kambista shell heading', () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain('Kambista Frontend');
  });
});
