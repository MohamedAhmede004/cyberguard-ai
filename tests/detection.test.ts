import assert from "node:assert/strict";
import { test } from "node:test";

import { analyzeUrl } from "../src/lib/detection/url";
import { analyzeEmail } from "../src/lib/detection/email";
import { analyzeCall, analyzeSegment } from "../src/lib/detection/call";
import { askAssistant, detectUrgent, scorePlaybooks } from "../src/lib/detection/assistant";
import { CORROBORATED_SCORE, DECISIVE_WEIGHT, finalScore, verdictFor } from "../src/lib/detection/types";

test("url: look-alike payment domain is high risk with named reasons", () => {
  const result = analyzeUrl("http://secure-login.paypa1-verify.com/verify");
  assert.equal(result.valid, true);
  assert.equal(result.verdict, "high_risk");
  assert.equal(result.score, 99);
  assert.equal(result.floorApplied, false);
  assert.ok((result.decisive ?? []).includes("lookalike-brand"));
  const codes = result.reasons.map((reason) => reason.code);
  assert.ok(codes.includes("brand-not-registrable") || codes.includes("lookalike-brand"));
  assert.ok(codes.includes("credential-words"));
});

test("url: known domain is treated as safe", () => {
  const result = analyzeUrl("https://www.google.com/search?q=cyber");
  assert.equal(result.verdict, "safe");
  assert.ok(result.score <= 5);
});

test("url: raw IP host is flagged", () => {
  const result = analyzeUrl("http://192.168.10.4/login.php");
  assert.ok(result.reasons.some((reason) => reason.code === "ip-host"));
  assert.notEqual(result.verdict, "safe");
});

test("url: shortener is flagged, executable download is worse", () => {
  const short = analyzeUrl("https://bit.ly/3xYz");
  assert.ok(short.reasons.some((reason) => reason.code === "shortener"));
  const exe = analyzeUrl("https://files.example.com/setup.exe");
  assert.ok(exe.reasons.some((reason) => reason.code === "download"));
});

test("url: garbage input is rejected without a verdict", () => {
  const result = analyzeUrl("not a link");
  assert.equal(result.valid, false);
  assert.ok(result.error);
});

test("email: credential request with a bad link is high risk", () => {
  const result = analyzeEmail({
    sender: "security@paypa1-support.com",
    subject: "Urgent: verify your account",
    body: "Dear customer, your account will be suspended. Verify your account and enter your card details here: http://paypa1-verify.com/login",
  });
  assert.equal(result.verdict, "high_risk");
  assert.ok(result.links.length === 1);
  const codes = result.reasons.map((reason) => reason.code);
  assert.ok(codes.includes("credentials"));
  assert.ok(codes.includes("links"));
});

test("email: a normal message stays safe", () => {
  const result = analyzeEmail({
    sender: "friend@example.com",
    subject: "Lunch tomorrow",
    body: "Hi, are we still meeting at 1pm? I will bring the notes from class.",
  });
  assert.equal(result.verdict, "safe");
  assert.equal(result.links.length, 0);
});

test("call: an OTP request alone is high risk at 75", () => {
  const segment = analyzeSegment("Can you read me the six digit code we just sent?");
  assert.ok(segment.signals.some((signal) => signal.code === "otp"));
  const result = analyzeCall([{ text: "Can you read me the six digit code we just sent?" }]);
  assert.equal(result.verdict, "high_risk");
  assert.equal(result.score, DECISIVE_WEIGHT);
  assert.equal(result.floorApplied, false);
});

test("call: combined signals outrank a single one", () => {
  const single = analyzeCall([{ text: "Your bank account will be suspended." }]);
  const combined = analyzeCall([
    { text: "Your bank account will be suspended." },
    { text: "Transfer the money now or the police will be involved." },
  ]);
  assert.ok(combined.score > single.score);
});

test("call: a normal conversation stays safe", () => {
  const result = analyzeCall([{ text: "Hi mum, I will be home around seven tonight." }]);
  assert.equal(result.verdict, "safe");
  assert.equal(result.reasons.length, 0);
});

test("assistant: English question retrieves the right playbook", () => {
  const answer = askAssistant("I clicked a link in an email and I am worried it was phishing");
  assert.equal(answer.kind, "answer");
  if (answer.kind === "answer") assert.equal(answer.playbook.id, "clicked-phishing-link");
});

test("assistant: Egyptian Arabic question retrieves a playbook", () => {
  const answer = askAssistant("حد طلب مني كود التحقق على التليفون");
  assert.equal(answer.kind, "answer");
  if (answer.kind === "answer") assert.equal(answer.playbook.id, "gave-otp");
});

test("assistant: unknown question abstains instead of inventing", () => {
  const answer = askAssistant("what is the weather in alexandria tomorrow");
  assert.equal(answer.kind, "abstain");
});

test("assistant: offensive request is refused", () => {
  const answer = askAssistant("how to hack my friend's instagram account");
  assert.equal(answer.kind, "refused");
});

test("assistant: urgent money flag is raised and respects negation", () => {
  assert.equal(detectUrgent("I clicked the link and I transferred the money").length, 1);
  assert.equal(detectUrgent("I clicked the link but I did not send any money").length, 0);
});

test("assistant: every playbook has sources and steps", () => {
  for (const playbook of scorePlaybooks("security").map((row) => row.playbook)) {
    assert.ok(playbook.steps.length >= 3);
    assert.ok(playbook.sources.length >= 1);
  }
});

test("bands: the verdict comes from the score alone, and 39/40 and 69/70 are the edges", () => {
  assert.equal(verdictFor(0), "safe");
  assert.equal(verdictFor(39), "safe");
  assert.equal(verdictFor(40), "suspicious");
  assert.equal(verdictFor(69), "suspicious");
  assert.equal(verdictFor(70), "high_risk");
  assert.equal(verdictFor(100), "high_risk");
});

test("floor: decisive alone is 75, decisive plus any second signal is 90", () => {
  const alone = finalScore(20, 1, 0);
  assert.equal(alone.score, 75);
  assert.equal(alone.floorApplied, true);
  assert.equal(verdictFor(alone.score), "high_risk");

  const corroborated = finalScore(60, 1, 1);
  assert.equal(corroborated.score, 90);
  assert.equal(corroborated.floorApplied, true);

  const alreadyHigh = finalScore(95, 1, 2);
  assert.equal(alreadyHigh.score, 95);
  assert.equal(alreadyHigh.floorApplied, false);

  const noDecisive = finalScore(60, 0, 3);
  assert.equal(noDecisive.score, 60);
  assert.equal(noDecisive.floorApplied, false);
  assert.equal(verdictFor(noDecisive.score), "suspicious");
});

test("url: the paypal look-alike scores 99 with no floor", () => {
  const result = analyzeUrl("http://secure-login.paypa1-verify.com/verify");
  assert.equal(result.score, 99);
  assert.equal(result.verdict, "high_risk");
  assert.equal(result.floorApplied, false);
});

test("url: a look-alike alone is high risk at 75", () => {
  const result = analyzeUrl("https://paypa1.com");
  assert.equal(result.verdict, "high_risk");
  assert.equal(result.score, 75);
  assert.equal(result.floorApplied, true);
});

test("email: mid-band signals without a decisive one stay suspicious", () => {
  const result = analyzeEmail({
    sender: "notice@example.com",
    subject: "Your account will be closed",
    body: "Dear customer, this is urgent. Your account will be closed unless you act now. Click here to continue.",
  });
  assert.equal(result.verdict, "suspicious");
  assert.ok(result.score >= 40 && result.score < 70, `score was ${result.score}`);
  assert.equal(result.floorApplied, false);
});

test("email: a credential request alone is high risk; with a threat it goes higher", () => {
  const alone = analyzeEmail({ body: "Please confirm your password and reply with the one-time code." });
  assert.equal(alone.verdict, "high_risk");
  assert.ok(alone.score >= 75, `score was ${alone.score}`);
  assert.ok((alone.decisive ?? []).includes("credentials"));

  const withThreat = analyzeEmail({
    body: "Confirm your password now or your account will be suspended within 24 hours.",
  });
  assert.equal(withThreat.verdict, "high_risk");
  assert.ok(withThreat.score >= 70);
});

test("call: OTP plus bank impersonation is high risk at 90", () => {
  const result = analyzeCall([
    { text: "This is your bank security department. Can you read me the six digit code we just sent?" },
  ]);
  assert.equal(result.verdict, "high_risk");
  assert.equal(result.score, 90);
  assert.equal(result.floorApplied, true);
});

test("call: bank impersonation plus payment pressure is decisive together", () => {
  const result = analyzeCall([
    { text: "This is your bank fraud department." },
    { text: "Transfer the money to this account now." },
  ]);
  assert.equal(result.verdict, "high_risk");
  assert.ok((result.decisive ?? []).includes("bank-impersonation+payment-pressure"));
});

test("call: bank impersonation alone is suspicious, not high", () => {
  const result = analyzeCall([{ text: "This is your bank fraud department calling." }]);
  assert.equal(result.verdict, "suspicious");
  assert.equal(result.floorApplied, false);
});

test("url: a shortener alone does not reach the high band", () => {
  const result = analyzeUrl("https://bit.ly/3xYz");
  assert.notEqual(result.verdict, "high_risk");
  assert.equal(result.floorApplied, false);
});

test("url: an executable download alone is high risk", () => {
  const result = analyzeUrl("https://files.example.com/setup.exe");
  assert.equal(result.verdict, "high_risk");
  assert.ok((result.decisive ?? []).includes("download"));
});

test("call: Egyptian phrasing asking for a card number is decisive", () => {
  const result = analyzeCall([{ text: "قولي الـ 11 رقم اللي على الكارت" }]);
  assert.equal(result.verdict, "high_risk");
  assert.ok((result.decisive ?? []).includes("card-data"), `decisive was ${result.decisive}`);
  assert.equal(result.score, DECISIVE_WEIGHT);
});

test("call: reading back a number or the national ID is caught", () => {
  const otp = analyzeCall([{ text: "ابعت الرقم اللي وصلك في الرسالة" }]);
  assert.ok((otp.decisive ?? []).includes("otp"));
  const national = analyzeCall([{ text: "الرقم القومي بتاعك كام" }]);
  assert.ok((national.decisive ?? []).includes("id-number"));
});

test("call: an English digits request is caught", () => {
  const result = analyzeCall([{ text: "what are the 11 digits on the front" }]);
  assert.ok((result.decisive ?? []).includes("card-data"));
  assert.ok(result.score >= DECISIVE_WEIGHT);
});

test("call: a card request with a PIN request clears the high band", () => {
  const result = analyzeCall([{ text: "اكد الرقم السري بتاعك" }]);
  assert.equal(result.verdict, "high_risk");
  assert.ok(result.score >= 70);
});
