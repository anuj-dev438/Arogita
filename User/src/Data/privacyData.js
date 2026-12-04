export const privacyControls = [
    { 
        id: 'personal-info', 
        title: 'Personal information', 
        subtitle: 'Manage profile details and contact info' 
    },
    { 
        id: 'data-permissions', 
        title: 'Data & permissions', 
        subtitle: 'Review app access and data preferences' 
    },
    { 
        id: 'privacy-policy', 
        title: 'Privacy policy', 
        subtitle: 'Read how Aarogya handles your data' 
    }
];

export const photoSharingToggles = [
    { 
        id: 'share-delivery', 
        title: 'Share delivery photos with me', 
        subtitle: 'View proof photos for completed deliveries',
        defaultState: true 
    },
    { 
        id: 'allow-updates', 
        title: 'Allow photo updates for orders', 
        subtitle: 'Let partners add delivery proof photos',
        defaultState: true
    }
];

export const infoBoxText = {
    message: 'Photos are used only to confirm delivery and resolve issues. You can update these preferences anytime.'
};