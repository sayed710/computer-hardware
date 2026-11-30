import assert from 'node:assert/strict';
import test from 'node:test';
import { computeConceptualThermals } from '../data/maintenance';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { TROUBLESHOOTING_SCENARIOS } from '../data/troubleshooting';
import {
  evaluateSimulatedPost,
  validateLaptopRepairStep,
  validatePcBuildStep,
} from './assemblyEngine';
import {
  evaluateDesktopCompatibility,
  evaluateLaptopUpgrade,
} from './compatibilityEngine';
import {
  createDefaultProgress,
  gradeQuizAttempt,
  updateSpacedRepetition,
  validateImportedProgress,
} from './quizEngine';
import { evaluateTroubleshootingAttempt } from './troubleshootingEngine';

const VALID_AM5_BUILD = {
  cpuId: 'cpu-r5-7600',
  motherboardId: 'mb-b650-atx',
  ramId: 'ram-ddr5-32',
  gpuId: 'gpu-rtx4070s',
  storageId: 'ssd-nvme-gen4',
  psuId: 'psu-750-atx3',
  coolerId: 'cooler-tower-158',
  caseId: 'case-mid-airflow',
};

test('evaluateDesktopCompatibility approves valid AM5 DDR5 build', () => {
  const report = evaluateDesktopCompatibility(VALID_AM5_BUILD);
  assert.equal(report.overallStatus, 'compatible');
  assert.ok(report.estimatedWatts >= 300);
  assert.ok(report.checks.every((c) => c.status === 'compatible'));
});

test('evaluateDesktopCompatibility catches socket, DDR4-on-DDR5, SO-DIMM, M.2 SATA, GPU length, and PSU wattage mismatches', () => {
  // Socket mismatch (AM4 CPU on AM5 board)
  const socketMismatch = evaluateDesktopCompatibility({
    ...VALID_AM5_BUILD,
    cpuId: 'cpu-r7-5800x',
  });
  assert.equal(socketMismatch.overallStatus, 'incompatible');
  assert.ok(socketMismatch.checks.some((c) => c.ruleId === 'cpu-socket' && c.status === 'incompatible'));

  // DDR4 on DDR5 board
  const ddrMismatch = evaluateDesktopCompatibility({
    ...VALID_AM5_BUILD,
    ramId: 'ram-ddr4-16',
  });
  assert.equal(ddrMismatch.overallStatus, 'incompatible');
  assert.ok(ddrMismatch.checks.some((c) => c.ruleId === 'ram-gen' && c.status === 'incompatible'));

  // SO-DIMM in Desktop DIMM
  const sodimmMismatch = evaluateDesktopCompatibility({
    ...VALID_AM5_BUILD,
    ramId: 'ram-ddr4-sodimm',
  });
  assert.equal(sodimmMismatch.overallStatus, 'incompatible');
  assert.ok(sodimmMismatch.checks.some((c) => c.ruleId === 'ram-formfactor' && c.status === 'incompatible'));

  // M.2 SATA on NVMe-only B650 board
  const m2Sata = evaluateDesktopCompatibility({
    ...VALID_AM5_BUILD,
    storageId: 'ssd-m2-sata',
  });
  assert.equal(m2Sata.overallStatus, 'incompatible');
  assert.ok(m2Sata.checks.some((c) => c.ruleId === 'storage-m2-proto' && c.status === 'incompatible'));

  // Flagship 355mm GPU inside 300mm Mini-ITX case + insufficient 450W PSU
  const clearanceAndPower = evaluateDesktopCompatibility({
    ...VALID_AM5_BUILD,
    motherboardId: 'mb-b760i-itx',
    cpuId: 'cpu-i5-14600k',
    gpuId: 'gpu-rtx4090-class',
    psuId: 'psu-450-basic',
    caseId: 'case-mini-itx',
  });
  assert.equal(clearanceAndPower.overallStatus, 'incompatible');
  assert.ok(clearanceAndPower.checks.some((c) => c.ruleId === 'gpu-clearance' && c.status === 'incompatible'));
  assert.ok(clearanceAndPower.checks.some((c) => c.ruleId === 'psu-wattage' && c.status === 'incompatible'));
});

test('evaluateDesktopCompatibility returns unknown when manufacturer GPU clearance spec is unlisted', () => {
  const report = evaluateDesktopCompatibility({
    ...VALID_AM5_BUILD,
    coolerId: 'cooler-am4-legacy', // will fail AM5; let's use AIO or check with cooler height <= 155
    caseId: 'case-unverified-oem',
  });
  assert.ok(report.checks.some((c) => c.ruleId === 'gpu-clearance-unknown' && c.status === 'unknown'));

  // With compatible cooler height (AM4 build with 145mm cooler on B450 + unverified OEM case -> overall unknown)
  const unknownOverall = evaluateDesktopCompatibility({
    cpuId: 'cpu-r7-5800x',
    motherboardId: 'mb-b450-matx',
    ramId: 'ram-ddr4-16',
    gpuId: 'gpu-rx7600',
    storageId: 'ssd-sata-25',
    psuId: 'psu-750-atx3',
    coolerId: 'cooler-am4-legacy',
    caseId: 'case-unverified-oem',
  });
  assert.equal(unknownOverall.overallStatus, 'unknown');
  assert.ok(unknownOverall.checks.some((c) => c.ruleId === 'cpu-bios' && c.status === 'warning'));
});

test('evaluateLaptopUpgrade enforces soldered RAM, SO-DIMM vs DIMM, and M.2 2280 vs 2230', () => {
  const validBiz = evaluateLaptopUpgrade({
    laptopModelId: 'lap-business',
    ramUpgradeId: 'lram-ddr5-sodimm',
    storageUpgradeId: 'lssd-2280',
  });
  assert.equal(validBiz.overallStatus, 'compatible');

  const ultrabookSoldered = evaluateLaptopUpgrade({
    laptopModelId: 'lap-ultrabook',
    ramUpgradeId: 'lram-ddr5-sodimm',
    storageUpgradeId: 'lssd-2280',
  });
  assert.equal(ultrabookSoldered.overallStatus, 'incompatible');
  assert.ok(ultrabookSoldered.checks.some((c) => c.ruleId === 'laptop-ram-soldered'));
  assert.ok(ultrabookSoldered.checks.some((c) => c.ruleId === 'laptop-ssd-length'));

  const desktopDimmInLaptop = evaluateLaptopUpgrade({
    laptopModelId: 'lap-gaming',
    ramUpgradeId: 'lram-desktop-dimm',
    storageUpgradeId: 'lssd-2280',
  });
  assert.equal(desktopDimmInLaptop.overallStatus, 'incompatible');
  assert.ok(desktopDimmInLaptop.checks.some((c) => c.ruleId === 'laptop-ram-dimm'));
});

test('PC Builder & Laptop Disassembly step validators enforce prerequisites and battery safety', () => {
  // Cannot mount cooler before CPU & paste
  const earlyCooler = validatePcBuildStep('step-cooler', ['step-case-prep']);
  assert.equal(earlyCooler.valid, false);
  assert.ok(earlyCooler.missingPrerequisites.includes('step-cpu'));
  assert.ok(earlyCooler.missingPrerequisites.includes('step-paste'));

  // Cannot install GPU before mounting motherboard
  const earlyGpu = validatePcBuildStep('step-gpu', ['step-case-prep', 'step-cpu']);
  assert.equal(earlyGpu.valid, false);
  assert.ok(earlyGpu.missingPrerequisites.includes('step-motherboard'));

  // Laptop critical safety violation if servicing RAM before disconnecting internal battery
  const liveBatteryRam = validateLaptopRepairStep('lap-service-ram', [
    'lap-shutdown',
    'lap-unplug',
    'lap-bottom-cover',
  ]);
  assert.equal(liveBatteryRam.valid, false);
  assert.equal(liveBatteryRam.criticalViolation, true);

  // Allowed after disconnecting battery
  const safeRam = validateLaptopRepairStep('lap-service-ram', [
    'lap-shutdown',
    'lap-unplug',
    'lap-bottom-cover',
    'lap-disconnect-battery',
  ]);
  assert.equal(safeRam.valid, true);
});

test('evaluateSimulatedPost reports accurate POST stage failures and full pass', () => {
  assert.equal(evaluateSimulatedPost([]).errorCode, 'NO_POWER');
  assert.equal(evaluateSimulatedPost(['step-psu', 'step-cables']).ledStatus.cpu, 'err');
  assert.equal(
    evaluateSimulatedPost(['step-psu', 'step-cables', 'step-cpu', 'step-paste', 'step-cooler']).ledStatus.dram,
    'err'
  );
  assert.equal(
    evaluateSimulatedPost(['step-psu', 'step-cables', 'step-cpu', 'step-paste', 'step-cooler', 'step-ram']).ledStatus.vga,
    'err'
  );
  const fullPass = evaluateSimulatedPost([
    'step-psu',
    'step-cables',
    'step-cpu',
    'step-paste',
    'step-cooler',
    'step-ram',
    'step-gpu',
    'step-nvme',
  ]);
  assert.equal(fullPass.passed, true);
  assert.equal(fullPass.bootStage, 'bios');
});

test('evaluateTroubleshootingAttempt grades systematic, lucky-guess, irrelevant-tool spamming, verification, and unsafe actions accurately', () => {
  const scenario = TROUBLESHOOTING_SCENARIOS[0];
  const correctAction = scenario.actions.find((a) => a.isCorrect && a.isSafe)!;
  const correctVerif = scenario.verificationOptions.find((v) => v.isCorrect)!;
  const wrongVerif = scenario.verificationOptions.find((v) => !v.isCorrect)!;
  const unsafeAction = TROUBLESHOOTING_SCENARIOS.flatMap((s) => s.actions).find((a) => !a.isSafe);
  const relevantTools = scenario.relevantTools!;
  const allTools = Object.keys(scenario.diagnostics) as Array<keyof typeof scenario.diagnostics>;
  const irrelevantTools = allTools.filter((t) => !relevantTools.includes(t));

  // Skipping Step 3 verification must NOT mark the ticket solved
  const skippedVerif = evaluateTroubleshootingAttempt(scenario, relevantTools, correctAction.id, {}, null);
  assert.equal(skippedVerif.solved, false);
  assert.equal(skippedVerif.actionCorrect, true);
  assert.equal(skippedVerif.verified, false);
  assert.equal(skippedVerif.awaitingVerification, true);
  assert.ok(skippedVerif.score <= 75);

  // Choosing an ineffective verification check must NOT mark the ticket solved
  const wrongVerifRes = evaluateTroubleshootingAttempt(scenario, relevantTools, correctAction.id, {}, wrongVerif.id);
  assert.equal(wrongVerifRes.solved, false);
  assert.equal(wrongVerifRes.actionCorrect, true);
  assert.equal(wrongVerifRes.verified, false);
  assert.equal(wrongVerifRes.awaitingVerification, true);
  assert.equal(wrongVerifRes.methodologyGrade, 'needs-review');

  // Lucky guess with valid verification
  const lucky = evaluateTroubleshootingAttempt(scenario, [], correctAction.id, {}, correctVerif.id);
  assert.equal(lucky.solved, true);
  assert.equal(lucky.verified, true);
  assert.equal(lucky.methodologyGrade, 'lucky-guess');
  assert.equal(lucky.score, 65);

  // Full systematic diagnosis + safe correct action + valid post-repair verification -> 100/100
  const systematic = evaluateTroubleshootingAttempt(scenario, relevantTools, correctAction.id, {}, correctVerif.id);
  assert.equal(systematic.solved, true);
  assert.equal(systematic.verified, true);
  assert.equal(systematic.methodologyGrade, 'systematic');
  assert.equal(systematic.score, 100);
  assert.equal(systematic.breakdown?.irrelevantUsed.length, 0);
  assert.equal(systematic.breakdown?.verificationPassed, true);

  // Clicking ALL buttons including irrelevant distractors must score strictly lower than targeted relevant diagnostics
  assert.ok(irrelevantTools.length >= 2, 'Scenario must include distractor diagnostic tools');
  const spammedAll = evaluateTroubleshootingAttempt(scenario, allTools, correctAction.id, {}, correctVerif.id);
  assert.equal(spammedAll.solved, true);
  assert.ok(spammedAll.score < systematic.score, 'Spamming irrelevant tools must incur a precision penalty');
  assert.equal(spammedAll.methodologyGrade, 'needs-review');
  assert.equal(spammedAll.breakdown?.irrelevantUsed.length, irrelevantTools.length);

  // Clicking ONLY irrelevant tools must score lower than lucky-guess and never earn systematic
  const onlyIrrelevant = evaluateTroubleshootingAttempt(scenario, irrelevantTools, correctAction.id, {}, correctVerif.id);
  assert.equal(onlyIrrelevant.solved, true);
  assert.ok(onlyIrrelevant.score < 65);
  assert.equal(onlyIrrelevant.methodologyGrade, 'needs-review');

  // Every scenario must define at least 1 correct and 1 distractor post-repair verification option
  for (const sc of TROUBLESHOOTING_SCENARIOS) {
    assert.ok(sc.verificationOptions.length >= 2, `${sc.id} must define verificationOptions`);
    assert.ok(sc.verificationOptions.some((v) => v.isCorrect), `${sc.id} must have a correct verification option`);
    assert.ok(sc.verificationOptions.some((v) => !v.isCorrect), `${sc.id} must have distractor verification options`);
  }

  if (unsafeAction) {
    const owner = TROUBLESHOOTING_SCENARIOS.find((s) => s.actions.some((a) => a.id === unsafeAction.id))!;
    const ownerVerif = owner.verificationOptions.find((v) => v.isCorrect)!;
    const unsafeRes = evaluateTroubleshootingAttempt(owner, [], unsafeAction.id, {}, ownerVerif.id);
    assert.equal(unsafeRes.safe, false);
    assert.equal(unsafeRes.solved, false);
    assert.equal(unsafeRes.methodologyGrade, 'unsafe');
    assert.equal(unsafeRes.score, 0);
  }
});

test('Quiz grading, spaced repetition, and progress import validation work strictly', () => {
  const sample = QUIZ_QUESTIONS.slice(0, 4);
  const answers: Record<string, number> = {
    [sample[0].id]: sample[0].correctIndex,
    [sample[1].id]: sample[1].correctIndex,
    [sample[2].id]: (sample[2].correctIndex + 1) % sample[2].options.length,
    [sample[3].id]: sample[3].correctIndex,
  };
  const graded = gradeQuizAttempt(sample, answers);
  assert.equal(graded.correctCount, 3);
  assert.equal(graded.percentage, 75);
  assert.deepEqual(graded.wrongQuestionIds, [sample[2].id]);

  // Spaced repetition moves missed item to box 1 and graduates after 3 consecutive correct answers
  let sr = updateSpacedRepetition({}, sample[2].id, false, 1000);
  assert.equal(sr[sample[2].id].box, 1);
  sr = updateSpacedRepetition(sr, sample[2].id, true, 2000);
  assert.equal(sr[sample[2].id].box, 2);
  sr = updateSpacedRepetition(sr, sample[2].id, true, 3000);
  assert.equal(sr[sample[2].id].box, 3);
  sr = updateSpacedRepetition(sr, sample[2].id, true, 4000);
  assert.equal(sr[sample[2].id], undefined);

  // Import validation accepts default v1 progress and rejects malformed/wrong version
  const validRes = validateImportedProgress(createDefaultProgress());
  assert.equal(validRes.valid, true);
  assert.equal(validateImportedProgress({ version: 99 }).valid, false);
  assert.equal(validateImportedProgress('not-an-object').valid, false);
  assert.equal(validateImportedProgress({ version: 1, viewedComponents: 'bad' }).valid, false);
});

test('computeConceptualThermals models pressure modes and throttling warning', () => {
  const positiveCool = computeConceptualThermals({
    intakeFans: 3,
    exhaustFans: 1,
    dustLevel: 5,
    pasteAgeYears: 0,
    ambientTempC: 22,
    loadPercent: 50,
  });
  assert.equal(positiveCool.pressureMode, 'positive');
  assert.equal(positiveCool.throttlingWarning, false);

  const chokedHot = computeConceptualThermals({
    intakeFans: 0,
    exhaustFans: 2,
    dustLevel: 95,
    pasteAgeYears: 6,
    ambientTempC: 35,
    loadPercent: 100,
  });
  assert.equal(chokedHot.pressureMode, 'negative');
  assert.equal(chokedHot.throttlingWarning, true);
});

test('Compatibility engine enforces same-socket CPU generation support and shared CPU/motherboard PCIe ceiling', () => {
  // Same socket (AM4), but A320 board does not support Ryzen 5000
  const unsupportedGen = evaluateDesktopCompatibility({
    ...VALID_AM5_BUILD,
    cpuId: 'cpu-r7-5800x',
    motherboardId: 'mb-a320-matx',
    ramId: 'ram-ddr4-16',
    storageId: 'ssd-sata-25',
  });
  assert.equal(unsupportedGen.overallStatus, 'incompatible');
  assert.ok(
    unsupportedGen.checks.some((c) => c.ruleId === 'cpu-generation' && c.status === 'incompatible'),
    'Must flag cpu-generation incompatibility when socket matches but chipset lacks generation support'
  );

  // PCIe 3.0 CPU (Ryzen 5 5500) on PCIe 4.0 B550 board caps both PCIe 4.0 GPU and PCIe 4.0 NVMe at PCIe 3.0
  const cpuPcieCap = evaluateDesktopCompatibility({
    ...VALID_AM5_BUILD,
    cpuId: 'cpu-r5-5500',
    motherboardId: 'mb-b550-atx',
    ramId: 'ram-ddr4-16',
    gpuId: 'gpu-rtx4070s',
    storageId: 'ssd-nvme-gen4',
  });
  assert.equal(cpuPcieCap.overallStatus, 'warning');
  assert.ok(
    cpuPcieCap.checks.some((c) => c.ruleId === 'gpu-pcie-gen' && c.status === 'warning' && /PCIe 3\.0/.test(c.summary.en)),
    'GPU PCIe link must negotiate to CPU PCIe 3.0 ceiling'
  );
  assert.ok(
    cpuPcieCap.checks.some((c) => c.ruleId === 'storage-pcie-gen' && c.status === 'warning' && /PCIe 3\.0/.test(c.summary.en)),
    'NVMe PCIe link must negotiate to CPU PCIe 3.0 ceiling'
  );
});

test('evaluateSimulatedPost supports iGPU VGA pass, SATA boot storage, and no-storage UEFI Setup entry', () => {
  const coreOnly = ['step-psu', 'step-cables', 'step-cpu', 'step-paste', 'step-cooler', 'step-ram'];

  // Without discrete GPU or iGPU -> VGA fault
  const noVga = evaluateSimulatedPost(coreOnly, { hasIntegratedGraphics: false });
  assert.equal(noVga.passed, false);
  assert.equal(noVga.ledStatus.vga, 'err');
  assert.match(noVga.errorCode ?? '', /VGA/i);

  // With iGPU and no storage -> passes VGA and enters UEFI Setup with BOOT LED warning
  const igpuNoStorage = evaluateSimulatedPost(coreOnly, { hasIntegratedGraphics: true });
  assert.equal(igpuNoStorage.passed, true);
  assert.equal(igpuNoStorage.bootStage, 'bios');
  assert.equal(igpuNoStorage.ledStatus.vga, 'ok');
  assert.equal(igpuNoStorage.ledStatus.boot, 'err');

  // With iGPU + SATA storage -> clean POST with BOOT LED ok
  const igpuSata = evaluateSimulatedPost([...coreOnly, 'step-sata'], { hasIntegratedGraphics: true });
  assert.equal(igpuSata.passed, true);
  assert.equal(igpuSata.ledStatus.vga, 'ok');
  assert.equal(igpuSata.ledStatus.boot, 'ok');
});

test('Troubleshooting engine deduplicates repeated diagnostic inspections and penalizes brute-force retries', () => {
  const scenario = TROUBLESHOOTING_SCENARIOS[0];
  const correctAction = scenario.actions.find((a) => a.isCorrect && a.isSafe)!;
  const correctVerif = scenario.verificationOptions.find((v) => v.isCorrect)!;
  const relevantTools = scenario.relevantTools!;

  // Inspecting the same single relevant tool 4 times must score identically to inspecting it once (< 100)
  const singleToolAttempt = evaluateTroubleshootingAttempt(
    scenario,
    [relevantTools[0]],
    correctAction.id,
    {},
    correctVerif.id
  );
  const duplicateToolAttempt = evaluateTroubleshootingAttempt(
    scenario,
    [relevantTools[0], relevantTools[0], relevantTools[0], relevantTools[0]],
    correctAction.id,
    {},
    correctVerif.id
  );
  assert.equal(duplicateToolAttempt.score, singleToolAttempt.score);
  assert.ok(duplicateToolAttempt.score < 100);

  // Brute-force failed attempts before picking the correct answer incur penalty & downgrade grade
  const bruteForced = evaluateTroubleshootingAttempt(
    scenario,
    relevantTools,
    correctAction.id,
    { incorrectCount: 2, unsafeCount: 0 },
    correctVerif.id
  );
  assert.equal(bruteForced.solved, true);
  assert.equal(bruteForced.methodologyGrade, 'needs-review');
  assert.equal(bruteForced.score, 70);
});

test('validateImportedProgress strictly rejects corrupt nested records, invalid module IDs, and prototype-pollution keys', () => {
  const base = createDefaultProgress();

  // Rejects unknown module IDs
  assert.equal(
    validateImportedProgress({ ...base, completedModules: ['desktop', 'nonexistent-module'] }).valid,
    false
  );

  // Rejects non-boolean completion flags
  assert.equal(
    validateImportedProgress({ ...base, pcBuildCompleted: 'yes' }).valid,
    false
  );

  // Rejects corrupt spacedRepetition box / missing fields
  assert.equal(
    validateImportedProgress({
      ...base,
      spacedRepetition: { q1: { questionId: 'q1', box: 9, wrongCount: 1, lastReviewedAt: 1000 } },
    }).valid,
    false
  );

  // Rejects prototype pollution keys parsed from JSON
  const protoPayload = JSON.parse(
    JSON.stringify(base).replace('"topicAccuracy":{}', '"topicAccuracy":{"__proto__":{"correct":1,"total":1}}')
  );
  assert.equal(validateImportedProgress(protoPayload).valid, false);

  // Rejects out-of-range quizHistory
  assert.equal(
    validateImportedProgress({
      ...base,
      quizHistory: [{ id: 'q1', date: 1000, mode: 'practice', score: 10, total: 5, percentage: 200 }],
    }).valid,
    false
  );

  // Deduplicates valid repeated entries cleanly
  const deduped = validateImportedProgress({
    ...base,
    viewedComponents: ['cpu', 'cpu', 'gpu'],
    completedModules: ['desktop', 'desktop'],
  });
  assert.equal(deduped.valid, true);
  assert.deepEqual(deduped.data?.viewedComponents, ['cpu', 'gpu']);
  assert.deepEqual(deduped.data?.completedModules, ['desktop']);
});


