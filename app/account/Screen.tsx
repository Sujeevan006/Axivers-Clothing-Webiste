'use client';

import React, { useState } from 'react';

export default function AccountPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');

  const { f, items } = useCopy(),
    v = f.lookup,
    list = items('privileges').filter((i) => i.text);
  return (
    <div className="cms-page cms-stack max-w-4xl">
      <Intro v={f.intro} />
      <div className="cms-columns">
        {v && (
          <form
            className="cms-panel"
            onSubmit={(e) => {
              e.preventDefault();
              if (v.button && orderNumber.trim())
                window.location.href =
                  '/track-order?' +
                  new URLSearchParams({ orderNumber: orderNumber.trim(), phone: phone.trim() });
            }}
          >
            {v.title && <h2>{v.title}</h2>}
            {v.description && <p>{v.description}</p>}
            <Input v={v} k="reference" value={orderNumber} set={setOrderNumber} required />
            {(v.phone || v.phonePlaceholder) && (
              <Input v={v} k="phone" type="tel" value={phone} set={setPhone} />
            )}
            {v.button && <button className="button-primary">{v.button}</button>}
          </form>
        )}
        {(list.length > 0 || f.privileges?.title) && (
          <div className="cms-panel">
            {f.privileges.title && <h2>{f.privileges.title}</h2>}
            {list.map((i) => (
              <p key={i.id}>{i.text}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
import { useCopy, Intro } from '../components/Content';
import { Input } from '../components/Fields';
