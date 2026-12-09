import { createAdminClient } from "./adminClient";

const request = createAdminClient("admin/admissions/campaigns");

export const getCurrentCampaign = () => request("/current");

export const listCampaignHistory = (page = 1) =>
  request("/history?page=" + page);

export const createCampaign = (input) => request("", "POST", input, 201);

export const editCampaign = (campaign, input) =>
  request("/" + campaign.id, "PATCH", {
    ...input,
    version: campaign.version,
  });

export const publishCampaign = (campaign) =>
  request("/" + campaign.id + "/publish", "POST", {
    version: campaign.version,
  });

export const unpublishCampaign = (campaign) =>
  request("/" + campaign.id + "/unpublish", "POST", {
    version: campaign.version,
  });

export const publishCampaignChanges = (campaign) =>
  request("/" + campaign.id + "/publish-changes", "POST", {
    version: campaign.version,
  });

export const discardCampaignChanges = (campaign) =>
  request("/" + campaign.id + "/pending", "DELETE", {
    version: campaign.version,
  });

export const finishCampaign = (campaign) =>
  request("/" + campaign.id + "/finish", "POST", {
    version: campaign.version,
  });

export const deleteCampaign = (campaign) =>
  request("/" + campaign.id, "DELETE", { version: campaign.version }, 204);
