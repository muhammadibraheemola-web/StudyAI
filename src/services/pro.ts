import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "./supabase";

function getProKey(userId: string) {
  return `studyai_pro_${userId}`;
}

/**
 * Checks whether the current account has StudyAI Pro.
 *
 * Pro is OFF by default for now.
 * Later, when payments are added, this service can be connected
 * to the real Pro subscription status.
 */
export async function isProUser(): Promise<boolean> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return false;
    }

    const savedStatus = await AsyncStorage.getItem(getProKey(user.id));

    return savedStatus === "true";
  } catch (error) {
    console.log("❌ Could not check Pro status:", error);
    return false;
  }
}

/**
 * Enables Pro for the current account.
 *
 * This is mainly for development/testing right now.
 * Real paid activation will be added later.
 */
export async function enablePro(): Promise<boolean> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return false;
    }

    await AsyncStorage.setItem(getProKey(user.id), "true");

    console.log("⭐ StudyAI Pro enabled");

    return true;
  } catch (error) {
    console.log("❌ Could not enable Pro:", error);
    return false;
  }
}

/**
 * Disables Pro for the current account.
 */
export async function disablePro(): Promise<boolean> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return false;
    }

    await AsyncStorage.setItem(getProKey(user.id), "false");

    console.log("StudyAI Pro disabled");

    return true;
  } catch (error) {
    console.log("❌ Could not disable Pro:", error);
    return false;
  }
}