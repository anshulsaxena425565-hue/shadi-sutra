import React from 'react'

export const invitationPath = import.meta.env.BASE_URL+'templates/viren-yukti/index.html'

export default function VirenYuktiTemplate({data, sample=false}) {
  // Only pass wedding fields. Use the frame element so private details stay out of URLs.
  const {bride,groom,brideFamily,groomFamily,date,events,venue,city,story,hashtag,welcome,gallery}=data
  const invitation=sample?undefined:JSON.stringify({bride,groom,brideFamily,groomFamily,date,events,venue,city,story,hashtag,welcome,gallery})
  return <iframe className="vy-invite-frame" data-invitation={invitation}
    src={invitationPath} title="Royal wedding invitation" allow="autoplay; fullscreen" allowFullScreen
    style={{display:'block',width:'100%',height:'100dvh',border:0,background:'#441921'}}/>
}
