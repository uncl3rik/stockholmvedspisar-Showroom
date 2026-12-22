import test from 'node:test';
import assert from 'node:assert/strict';
import { contactEmail, contactHref, contactMailto, contactPayload, submitContact, formspreeEndpoint } from '../src/lib/contact.ts';
const fields={name:' Test ',email:'test@example.com',message:' En fråga '};
function configureForm(t, id='abcd1234') {
  const previous = process.env.NEXT_PUBLIC_FORMSPREE_FORM_ID;
  process.env.NEXT_PUBLIC_FORMSPREE_FORM_ID = id;
  t.after(()=>{
    if (previous === undefined) delete process.env.NEXT_PUBLIC_FORMSPREE_FORM_ID;
    else process.env.NEXT_PUBLIC_FORMSPREE_FORM_ID = previous;
  });
}
test('direct mail, product questions and studio requests use the same recipient',()=>{
  assert.equal(contactEmail,'karl-erik@jeanbaptiste.se');
  assert.equal(contactHref,'mailto:karl-erik@jeanbaptiste.se');
  const question = new URL(contactMailto({...fields,message:'Fråga om Jøtul & Kratki?'}));
  assert.equal(question.pathname,contactEmail);
  assert.equal(question.searchParams.get('body'),'Test\n\ntest@example.com\n\nFråga om Jøtul & Kratki?');
  const draftUrl='https://example.com/designa?modell=liggande&kul=vit';
  const quote = new URL(contactMailto({...fields,message:'',draftSummary:'Portal',draftUrl}));
  assert.equal(quote.pathname,contactEmail);
  assert.match(quote.searchParams.get('subject'),/Prisförslag/);
  assert.ok(quote.searchParams.get('body').endsWith('Portal\n\n'+draftUrl));
});
test('payload trims fields and omits an unselected draft',()=>{
 const p=contactPayload(fields);assert.equal(p.name,'Test');assert.equal(p.message,'En fråga');assert.equal('utkast' in p,false);
});
test('selected draft includes summary and link',()=>{
 const p=contactPayload({...fields,draftSummary:'Puts',draftUrl:'https://example.com/designa'});assert.equal(p.utkast,'Puts');assert.equal(p.utkast_lank,'https://example.com/designa');
});
test('a missing or malformed form ID cannot send data to a previous recipient',async t=>{
  configureForm(t,'');
  let called=false;
  for (const id of ['', ' ', '../other', 'https://example.com']) {
    process.env.NEXT_PUBLIC_FORMSPREE_FORM_ID=id;
    assert.equal(formspreeEndpoint(),null);
    await assert.rejects(submitContact(fields,async()=>{called=true;return new Response();}),/mejlapp/);
  }
  assert.equal(called,false);
});
test('invalid fields never reach delivery',async t=>{
 configureForm(t);
 let called=false;await assert.rejects(submitContact({...fields,email:'invalid'},async()=>{called=true;return new Response();}));assert.equal(called,false);
});
test('submission uses configured endpoint',async t=>{
 configureForm(t);
 await submitContact(fields,async(url,options)=>{assert.equal(url,'https://formspree.io/f/abcd1234');assert.equal(options.method,'POST');assert.equal(JSON.parse(options.body).email,fields.email);return new Response('{}',{status:200});});
});
test('server and network errors never become success',async t=>{
 configureForm(t);
 await assert.rejects(submitContact(fields,async()=>new Response('{}',{status:422})),/kunde inte skickas/);
 await assert.rejects(submitContact(fields,async()=>new Response('{}',{status:429})),/För många/);
 await assert.rejects(submitContact(fields,async()=>{throw new TypeError('offline');}),/offline/);
});
test('a price request may be sent without typing an extra message',()=>{
  const request = contactPayload({...fields,message:'  ',draftSummary:'Portal'});
  assert.match(request.message,/prisförslag/);
  assert.throws(()=>contactPayload({...fields,message:' '}));
});
test('optional room photo uses multipart with the attached design',async t=>{
  configureForm(t);
  const photo=new File(['demo'],'rum.jpg',{type:'image/jpeg'});
  await submitContact({...fields,photo,draftSummary:'Portal',draftUrl:'https://example.com/designa'},async(url,options)=>{
    assert.ok(options.body instanceof FormData);
    assert.equal(options.body.get('attachment').name,'rum.jpg');
    assert.equal(options.body.get('utkast'),'Portal');
    assert.equal(options.body.get('utkast_lank'),'https://example.com/designa');
    assert.equal(options.headers['Content-Type'],undefined);
    return new Response('{}');
  });
});
