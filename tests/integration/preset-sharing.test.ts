import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SIMULATOR_STATE } from "@/lib/validators/simulator";
import { SHARE_LIMITS } from "@/lib/validators/preset";
import { deleteAccount, exportUserData } from "@/services/account.service";
import {
  PresetNotFoundError,
  SelfShareError,
  ShareLimitError,
  copySharedPreset,
  createPreset,
  deletePreset,
  dismissSharedPreset,
  getSharedPreset,
  listPresets,
  listReceivedPresets,
  revokeShare,
  sharePreset,
} from "@/services/preset.service";
import { PASSWORD, cleanup, makeUser } from "./helpers";

const input = (name: string) => ({
  name,
  state: DEFAULT_SIMULATOR_STATE,
  lensId: null,
  cameraProfileId: null,
});

describe("partage de setups entre comptes", () => {
  const ids: string[] = [];
  afterAll(async () => {
    await cleanup(ids);
  });

  async function pair() {
    const owner = await makeUser("owner");
    const friend = await makeUser("friend");
    ids.push(owner.id, friend.id);
    const preset = await createPreset(owner.id, input("Portrait 85"));
    return { owner, friend, preset };
  }

  it("le destinataire retrouve le setup, avec le nom de son auteur", async () => {
    const { owner, friend, preset } = await pair();
    await sharePreset(owner.id, preset.id, friend.email);

    const received = await listReceivedPresets(friend.id);
    expect(received.map((r) => r.preset.name)).toEqual(["Portrait 85"]);
    expect(received[0].preset.user.name).toBe(owner.name);

    const opened = await getSharedPreset(friend.id, preset.id);
    expect(opened?.name).toBe("Portrait 85");
  });

  it("le propriétaire voit avec qui il a partagé", async () => {
    const { owner, friend, preset } = await pair();
    await sharePreset(owner.id, preset.id, friend.email);

    const mine = await listPresets(owner.id);
    expect(mine[0].shares.map((s) => s.recipient.email)).toEqual([friend.email]);
  });

  it("un compte inconnu ne produit ni erreur ni partage (on ne révèle pas qui est inscrit)", async () => {
    const { owner, preset } = await pair();
    await expect(
      sharePreset(owner.id, preset.id, "personne-ici@test.local"),
    ).resolves.toBeUndefined();
    expect(await prisma.presetShare.count({ where: { presetId: preset.id } })).toBe(0);
  });

  it("refuse de partager avec soi-même", async () => {
    const { owner, preset } = await pair();
    await expect(sharePreset(owner.id, preset.id, owner.email)).rejects.toThrow(
      SelfShareError,
    );
  });

  it("partager deux fois n'ajoute rien", async () => {
    const { owner, friend, preset } = await pair();
    await sharePreset(owner.id, preset.id, friend.email);
    await sharePreset(owner.id, preset.id, friend.email);
    expect(await prisma.presetShare.count({ where: { presetId: preset.id } })).toBe(1);
  });

  it("on ne peut partager que ses propres setups", async () => {
    const { owner, friend, preset } = await pair();
    const stranger = await makeUser("stranger");
    ids.push(stranger.id);
    await expect(
      sharePreset(stranger.id, preset.id, friend.email),
    ).rejects.toThrow(PresetNotFoundError);
    expect(owner.id).not.toBe(stranger.id);
  });

  it("un tiers ne voit pas un setup qui n'est pas partagé avec lui", async () => {
    const { owner, friend, preset } = await pair();
    const stranger = await makeUser("stranger");
    ids.push(stranger.id);
    await sharePreset(owner.id, preset.id, friend.email);

    expect(await getSharedPreset(stranger.id, preset.id)).toBeNull();
    expect(await listReceivedPresets(stranger.id)).toHaveLength(0);
  });

  it("le propriétaire retire l'accès ; un tiers ne peut pas le faire", async () => {
    const { owner, friend, preset } = await pair();
    const stranger = await makeUser("stranger");
    ids.push(stranger.id);
    await sharePreset(owner.id, preset.id, friend.email);
    const [share] = (await listPresets(owner.id))[0].shares;

    await expect(revokeShare(stranger.id, preset.id, share.id)).rejects.toThrow(
      PresetNotFoundError,
    );
    await revokeShare(owner.id, preset.id, share.id);
    expect(await getSharedPreset(friend.id, preset.id)).toBeNull();
  });

  it("le destinataire en garde une copie qui lui appartient, sans toucher l'original", async () => {
    const { owner, friend, preset } = await pair();
    await sharePreset(owner.id, preset.id, friend.email);

    const copy = await copySharedPreset(friend.id, preset.id);
    expect(copy.name).toBe("Portrait 85");
    expect((await listPresets(friend.id)).map((p) => p.id)).toContain(copy.id);

    // sa copie est à lui : la supprimer ne change rien pour l'original
    await deletePreset(friend.id, copy.id);
    expect((await listPresets(owner.id)).map((p) => p.id)).toContain(preset.id);
  });

  it("le destinataire retire le setup de sa liste, l'original reste", async () => {
    const { owner, friend, preset } = await pair();
    await sharePreset(owner.id, preset.id, friend.email);
    await dismissSharedPreset(friend.id, preset.id);

    expect(await listReceivedPresets(friend.id)).toHaveLength(0);
    expect((await listPresets(owner.id)).map((p) => p.id)).toContain(preset.id);
  });

  it("copier un setup non partagé échoue", async () => {
    const { friend, preset } = await pair();
    await expect(copySharedPreset(friend.id, preset.id)).rejects.toThrow(
      PresetNotFoundError,
    );
  });

  it("respecte le maximum de comptes par setup", async () => {
    const { owner, preset } = await pair();
    const recipients = await Promise.all(
      Array.from({ length: SHARE_LIMITS.perPreset }, () => makeUser("many")),
    );
    ids.push(...recipients.map((r) => r.id));
    await prisma.presetShare.createMany({
      data: recipients.map((r) => ({ presetId: preset.id, recipientId: r.id })),
    });

    const extra = await makeUser("extra");
    ids.push(extra.id);
    await expect(sharePreset(owner.id, preset.id, extra.email)).rejects.toThrow(
      ShareLimitError,
    );
    // même réponse pour un email inconnu : la limite ne trahit rien
    await expect(
      sharePreset(owner.id, preset.id, "inconnu@test.local"),
    ).rejects.toThrow(ShareLimitError);
  });

  it("supprimer le setup supprime ses partages", async () => {
    const { owner, friend, preset } = await pair();
    await sharePreset(owner.id, preset.id, friend.email);
    await deletePreset(owner.id, preset.id);
    expect(await listReceivedPresets(friend.id)).toHaveLength(0);
  });

  it("l'export RGPD compte les partages sans révéler d'emails, et liste les setups reçus", async () => {
    const { owner, friend, preset } = await pair();
    await sharePreset(owner.id, preset.id, friend.email);

    const ownerData = await exportUserData(owner.id);
    expect(ownerData.presets[0]._count.shares).toBe(1);
    expect(JSON.stringify(ownerData)).not.toContain(friend.email);

    const friendData = await exportUserData(friend.id);
    expect(friendData.sharedWithMe.map((s) => s.presetName)).toEqual(["Portrait 85"]);
  });

  it("supprimer le compte destinataire retire les setups reçus", async () => {
    const { owner, friend, preset } = await pair();
    await sharePreset(owner.id, preset.id, friend.email);
    await deleteAccount(friend.id, PASSWORD);
    expect(await prisma.presetShare.count({ where: { recipientId: friend.id } })).toBe(0);
  });

  it("supprimer le compte propriétaire retire ses setups et leurs partages", async () => {
    const { owner, friend, preset } = await pair();
    await sharePreset(owner.id, preset.id, friend.email);
    await deleteAccount(owner.id, PASSWORD);
    expect(await listReceivedPresets(friend.id)).toHaveLength(0);
  });
});
