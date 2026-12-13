import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateHeadSurface,
  generateAmbientStreams,
  generateHeadPointCloud,
} from './headSculpt';

test('generateHeadPointCloud produces expected counts with finite values', () => {
  const cloud = generateHeadPointCloud(600, 150, 200, 42);
  assert.equal(cloud.count, 950);
  assert.equal(cloud.positions.length, 950 * 3);
  assert.equal(cloud.normals.length, 950 * 3);
  assert.equal(cloud.brightness.length, 950);
  assert.equal(cloud.sizes.length, 950);

  for (let i = 0; i < cloud.positions.length; i++) {
    assert.equal(Number.isFinite(cloud.positions[i]), true);
    assert.equal(Number.isFinite(cloud.normals[i]), true);
  }
  for (let i = 0; i < cloud.count; i++) {
    assert.equal(Number.isFinite(cloud.brightness[i]), true);
    assert.ok(cloud.sizes[i] > 0, 'particle size must be positive');
  }
});

test('generateHeadPointCloud is deterministic for identical seed', () => {
  const a = generateHeadPointCloud(300, 100, 100, 999);
  const b = generateHeadPointCloud(300, 100, 100, 999);
  assert.deepEqual(a.positions, b.positions);
  assert.deepEqual(a.brightness, b.brightness);
});

test('evaluateHeadSurface sculpts projecting nose bridge and recessed eye sockets', () => {
  const noseTip = evaluateHeadSurface(0, Math.asin(-0.18));
  const eyeSocket = evaluateHeadSurface(0.295, Math.asin(0.04));
  const chin = evaluateHeadSurface(0, Math.asin(-0.59));

  assert.ok(
    noseTip.z > eyeSocket.z + 0.2,
    `Expected nose tip (${noseTip.z.toFixed(3)}) to project well ahead of eye socket (${eyeSocket.z.toFixed(3)})`,
  );
  assert.ok(noseTip.featureWeight > eyeSocket.featureWeight);
  assert.ok(chin.y < noseTip.y, 'chin must sit below nose tip');
});

test('generateAmbientStreams yields valid finite particle buffers', () => {
  const streams = generateAmbientStreams(250, 77);
  assert.equal(streams.count, 250);
  assert.equal(streams.positions.length, 750);
  for (let i = 0; i < streams.count; i++) {
    assert.ok(streams.brightness[i] > 0);
    assert.ok(streams.sizes[i] > 0);
  }
});
