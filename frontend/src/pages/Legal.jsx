import { Reveal } from "../components/motion";

const INTRO =
  "The contents of this web site are the property of Kmfoundation and are protected under the copyright laws. It is prohibited to capture, reproduce or reuse the contents of this site for commercial purposes. It is prohibited to capture, reproduce or reuse the contents of this site for offline distribution. Questions regarding use of this site for any reason other than academic program searching should be directed to the company:";

const SECTIONS = [
  ["Accuracy", "Although care has been taken in preparing the information contained in this document, Kmfoundation does not and cannot guarantee the accuracy thereof. Anyone using the information does so at their risk and shall be deemed to indemnify Kmfoundation from any and all injury or damage arising from such use."],
  ["Safety", "The Company does not warrant that use of the Website will be free from virus contamination. Users are advised to take adequate precautions to protect their equipment from such contamination. The Company provides external links as a service to users of its web site but does not accept responsibility for, or endorse the content or condition of, any linked site."],
  ["Completeness Of Information", "Every effort is made to ensure information on this web site is up to date. However, Kmfoundation gives no warranty and accepts no responsibility for the completeness of the material; reserves the right at any time to make changes as it deems appropriate. No reliance should be made on the material. University details given on the website must be checked with the related university."],
  ["Data Submission", "Kmfoundation does not want to receive confidential or proprietary information from you through our website. Any material, information or other communication you may transmit or post to the website will be considered non-confidential and non proprietary. Kmfoundation and its designees will be free to copy, disclose, distribute, incorporate or otherwise use the communications in all data, images, sounds, text and other things embodied therein for any and all commercial or non-commercial purposes. You are prohibited from posting or transmitting to or from the site any unlawful, threatening, libelous, defamatory, obscene, pornographic, or other material that would violate any law. Information submitted/ contained on this website will be property of Kmfoundation and the Company reserves the right to use it for but not limited to Advising, Promotions and Events Subscriptions and Newsletters and Job Opportunities."],
  ["Copyright", "Kmfoundation claims copyright ownership of all material on this web site, unless expressly stated otherwise."],
  ["Variation of the Agreement", "antamonica reserves the right to change the terms, conditions and notices under which the Website is offered. Kmfoundation and the hosts of this site hereby exclude liability for any claims, losses, demands or damages of any kind whatsoever with respect to any information and/or services provided on our website including but not limited to direct, indirect, incidental or consequential loss or damages, compensatory damages or loss of profits or data whether based on a breach of contract or warranty, delict or tort (including negligence), product liability or otherwise."],
];

export default function Legal({ kind }) {
  const terms = kind === "terms";
  return (
    <div data-testid={terms ? "terms-page" : "privacy-page"} className="bg-white py-20">
      <div className="mx-auto max-w-4xl px-6">
        <Reveal>
          <h1 className="font-inter text-4xl font-bold text-[#111] sm:text-5xl">{terms ? "Terms of use" : "Privacy Policy"}</h1>
          <span className="mt-4 block h-1 w-20 bg-km-red" />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-10 font-inter text-[15px] leading-7 text-[#555]">{INTRO}</p>
          <p className="mt-4 font-inter text-[15px] font-semibold text-[#111]">KM Foundation Eductational Services</p>
          {terms ? (
            <>
              <p className="mt-2 font-inter text-[15px] text-[#555]">Email: executivedirector@info@kmfoundation.co.in</p>
              <p className="mt-4 font-inter text-[15px] leading-7 text-[#555]">
                In addition, none of the content of this website will form any part of any contract between us or constitutes an offer by us. Specific disclaimers may apply in addition to certain content or parts of the site.
              </p>
            </>
          ) : (
            <p className="mt-4 font-inter text-[15px] leading-7 text-[#555]">{INTRO}</p>
          )}
        </Reveal>
        {SECTIONS.map(([t, body]) => (
          <Reveal key={t} className="mt-10">
            <h2 className="font-inter text-xl font-semibold text-[#111]">{terms && t === "Completeness Of Information" ? "Completeness of Information" : t}</h2>
            <p className="mt-3 font-inter text-[15px] leading-7 text-[#555]">{body}</p>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
