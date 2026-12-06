import { useState, useCallback } from 'react';
import { useTownStore, type IdleRewardPreview } from '../stores/useTownStore';
import { useEconomyStore } from '../stores/useEconomyStore';

export type { IdleRewardPreview };

/**
 * Manages idle reward state for the startup modal.
 *
 * Usage:
 *  1. Call `checkIdleRewards()` once after DB hydration.
 *  2. If `pendingReward` is non-null, show the IdleRewardModal.
 *  3. Call `claimReward(false)` or `claimReward(true)` when the user taps.
 */
export function useIdleRewards() {
  const [pendingReward, setPendingReward] = useState<IdleRewardPreview | null>(null);

  const previewIdleReward = useTownStore((s) => s.previewIdleReward);
  const collectIdleCoins = useTownStore((s) => s.collectIdleCoins);
  const resetLastIdleAt = useTownStore((s) => s.resetLastIdleAt);
  const addCoins = useEconomyStore((s) => s.addCoins);

  /** Call once after DB hydration to check whether idle rewards are available. */
  const checkIdleRewards = useCallback(() => {
    const reward = previewIdleReward();
    if (reward !== null && reward.totalCoins > 0) {
      setPendingReward(reward);
    }
  }, [previewIdleReward]);

  /**
   * Claim the pending reward.
   * @param double  true = the user watched an ad to double the reward
   */
  const claimReward = useCallback(
    (double: boolean) => {
      if (!pendingReward) return;
      // collectIdleCoins resets the clock and returns the actual amount
      const earned = collectIdleCoins();
      const finalCoins = double ? earned * 2 : earned;
      if (finalCoins > 0) addCoins(finalCoins);
      setPendingReward(null);
      if (__DEV__) console.log(`[IdleReward] claimed ${finalCoins} coins (double=${double})`);
    },
    [pendingReward, collectIdleCoins, addCoins],
  );

  /**
   * Dismiss without claiming (edge-case: user closes modal without tapping).
   * Still resets the clock so the modal won't re-appear immediately.
   */
  const dismissReward = useCallback(() => {
    resetLastIdleAt();
    setPendingReward(null);
  }, [resetLastIdleAt]);

  return { pendingReward, checkIdleRewards, claimReward, dismissReward };
}
