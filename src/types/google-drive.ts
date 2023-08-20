export interface Schema$Permission {
    /**
     * Whether the permission allows the file to be discovered through search. This is only applicable for permissions of type `domain` or `anyone`.
     */
    allowFileDiscovery?: boolean | null;
    /**
     * Output only. Whether the account associated with this permission has been deleted. This field only pertains to user and group permissions.
     */
    deleted?: boolean | null;
    /**
     * Output only. The "pretty" name of the value of the permission. The following is a list of examples for each type of permission: * `user` - User's full name, as defined for their Google account, such as "Joe Smith." * `group` - Name of the Google Group, such as "The Company Administrators." * `domain` - String domain name, such as "thecompany.com." * `anyone` - No `displayName` is present.
     */
    displayName?: string | null;
    /**
     * The domain to which this permission refers.
     */
    domain?: string | null;
    /**
     * The email address of the user or group to which this permission refers.
     */
    emailAddress?: string | null;
    /**
     * The time at which this permission will expire (RFC 3339 date-time). Expiration times have the following restrictions: - They can only be set on user and group permissions - The time must be in the future - The time cannot be more than a year in the future
     */
    expirationTime?: string | null;
    /**
     * Output only. The ID of this permission. This is a unique identifier for the grantee, and is published in User resources as `permissionId`. IDs should be treated as opaque values.
     */
    id?: string | null;
    /**
     * Output only. Identifies what kind of resource this is. Value: the fixed string `"drive#permission"`.
     */
    kind?: string | null;
    /**
     * Whether the account associated with this permission is a pending owner. Only populated for `user` type permissions for files that are not in a shared drive.
     */
    pendingOwner?: boolean | null;
    /**
     * Output only. Details of whether the permissions on this shared drive item are inherited or directly on this item. This is an output-only field which is present only for shared drive items.
     */
    permissionDetails?: Array<{
        inherited?: boolean;
        inheritedFrom?: string;
        permissionType?: string;
        role?: string;
    }> | null;
    /**
     * Output only. A link to the user's profile photo, if available.
     */
    photoLink?: string | null;
    /**
     * The role granted by this permission. While new values may be supported in the future, the following are currently allowed: * `owner` * `organizer` * `fileOrganizer` * `writer` * `commenter` * `reader`
     */
    role?: string | null;
    /**
     * Output only. Deprecated: Output only. Use `permissionDetails` instead.
     */
    teamDrivePermissionDetails?: Array<{
        inherited?: boolean;
        inheritedFrom?: string;
        role?: string;
        teamDrivePermissionType?: string;
    }> | null;
    /**
     * The type of the grantee. Valid values are: * `user` * `group` * `domain` * `anyone` When creating a permission, if `type` is `user` or `group`, you must provide an `emailAddress` for the user or group. When `type` is `domain`, you must provide a `domain`. There isn't extra information required for an `anyone` type.
     */
    type?: string | null;
    /**
     * Indicates the view for this permission. Only populated for permissions that belong to a view. 'published' is the only supported value.
     */
    view?: string | null;
}
/**
 * A list of permissions for a file.
 */
export interface Schema$PermissionList {
    /**
     * Identifies what kind of resource this is. Value: the fixed string `"drive#permissionList"`.
     */
    kind?: string | null;
    /**
     * The page token for the next page of permissions. This field will be absent if the end of the permissions list has been reached. If the token is rejected for any reason, it should be discarded, and pagination should be restarted from the first page of results. The page token is typically valid for several hours. However, if new items are added or removed, your expected results might differ.
     */
    nextPageToken?: string | null;
    /**
     * The list of permissions. If nextPageToken is populated, then this list may be incomplete and an additional page of results should be fetched.
     */
    permissions?: Schema$Permission[];
}
/**
 * A reply to a comment on a file.
 */
export interface Schema$Reply {
    /**
     * The action the reply performed to the parent comment. Valid values are: * `resolve` * `reopen`
     */
    action?: string | null;
    /**
     * Output only. The author of the reply. The author's email address and permission ID will not be populated.
     */
    author?: Schema$User;
    /**
     * The plain text content of the reply. This field is used for setting the content, while `htmlContent` should be displayed. This is required on creates if no `action` is specified.
     */
    content?: string | null;
    /**
     * The time at which the reply was created (RFC 3339 date-time).
     */
    createdTime?: string | null;
    /**
     * Output only. Whether the reply has been deleted. A deleted reply has no content.
     */
    deleted?: boolean | null;
    /**
     * Output only. The content of the reply with HTML formatting.
     */
    htmlContent?: string | null;
    /**
     * Output only. The ID of the reply.
     */
    id?: string | null;
    /**
     * Output only. Identifies what kind of resource this is. Value: the fixed string `"drive#reply"`.
     */
    kind?: string | null;
    /**
     * The last time the reply was modified (RFC 3339 date-time).
     */
    modifiedTime?: string | null;
}

export interface Schema$User {
    /**
     * Output only. A plain text displayable name for this user.
     */
    displayName?: string | null;
    /**
     * Output only. The email address of the user. This may not be present in certain contexts if the user has not made their email address visible to the requester.
     */
    emailAddress?: string | null;
    /**
     * Output only. Identifies what kind of resource this is. Value: the fixed string `"drive#user"`.
     */
    kind?: string | null;
    /**
     * Output only. Whether this user is the requesting user.
     */
    me?: boolean | null;
    /**
     * Output only. The user's ID as visible in Permission resources.
     */
    permissionId?: string | null;
    /**
     * Output only. A link to the user's profile photo, if available.
     */
    photoLink?: string | null;
}

export interface Schema$Label {
    /**
     * A map of the fields on the label, keyed by the field's ID.
     */
    fields?: { [key: string]: Schema$LabelField } | null;
    /**
     * The ID of the label.
     */
    id?: string | null;
    /**
     * This is always drive#label
     */
    kind?: string | null;
    /**
     * The revision ID of the label.
     */
    revisionId?: string | null;
}
/**
 * Representation of field, which is a typed key-value pair.
 */
export interface Schema$LabelField {
    /**
     * Only present if valueType is dateString. RFC 3339 formatted date: YYYY-MM-DD.
     */
    dateString?: string[] | null;
    /**
     * The identifier of this label field.
     */
    id?: string | null;
    /**
     * Only present if `valueType` is `integer`.
     */
    integer?: string[] | null;
    /**
     * This is always drive#labelField.
     */
    kind?: string | null;
    /**
     * Only present if `valueType` is `selection`
     */
    selection?: string[] | null;
    /**
     * Only present if `valueType` is `text`.
     */
    text?: string[] | null;
    /**
     * Only present if `valueType` is `user`.
     */
    user?: Schema$User[];
    /**
     * The field type. While new values may be supported in the future, the following are currently allowed: * `dateString` * `integer` * `selection` * `text` * `user`
     */
    valueType?: string | null;
}


export interface Schema$ContentRestriction {
    /**
     * Whether the content restriction can only be modified or removed by a user who owns the file. For files in shared drives, any user with `organizer` capabilities can modify or remove this content restriction.
     */
    ownerRestricted?: boolean | null;
    /**
     * Whether the content of the file is read-only. If a file is read-only, a new revision of the file may not be added, comments may not be added or modified, and the title of the file may not be modified.
     */
    readOnly?: boolean | null;
    /**
     * Reason for why the content of the file is restricted. This is only mutable on requests that also set `readOnly=true`.
     */
    reason?: string | null;
    /**
     * Output only. The user who set the content restriction. Only populated if `readOnly` is true.
     */
    restrictingUser?: Schema$User;
    /**
     * The time at which the content restriction was set (formatted RFC 3339 timestamp). Only populated if readOnly is true.
     */
    restrictionTime?: string | null;
    /**
     * Output only. The type of the content restriction. Currently the only possible value is `globalContentRestriction`.
     */
    type?: string | null;
}
/**
 * Representation of a shared drive.
 */
export interface Schema$Drive {
    /**
     * An image file and cropping parameters from which a background image for this shared drive is set. This is a write only field; it can only be set on `drive.drives.update` requests that don't set `themeId`. When specified, all fields of the `backgroundImageFile` must be set.
     */
    backgroundImageFile?: {
        id?: string;
        width?: number;
        xCoordinate?: number;
        yCoordinate?: number;
    } | null;
    /**
     * Output only. A short-lived link to this shared drive's background image.
     */
    backgroundImageLink?: string | null;
    /**
     * Output only. Capabilities the current user has on this shared drive.
     */
    capabilities?: {
        canAddChildren?: boolean;
        canChangeCopyRequiresWriterPermissionRestriction?: boolean;
        canChangeDomainUsersOnlyRestriction?: boolean;
        canChangeDriveBackground?: boolean;
        canChangeDriveMembersOnlyRestriction?: boolean;
        canChangeSharingFoldersRequiresOrganizerPermissionRestriction?: boolean;
        canComment?: boolean;
        canCopy?: boolean;
        canDeleteChildren?: boolean;
        canDeleteDrive?: boolean;
        canDownload?: boolean;
        canEdit?: boolean;
        canListChildren?: boolean;
        canManageMembers?: boolean;
        canReadRevisions?: boolean;
        canRename?: boolean;
        canRenameDrive?: boolean;
        canResetDriveRestrictions?: boolean;
        canShare?: boolean;
        canTrashChildren?: boolean;
    } | null;
    /**
     * The color of this shared drive as an RGB hex string. It can only be set on a `drive.drives.update` request that does not set `themeId`.
     */
    colorRgb?: string | null;
    /**
     * The time at which the shared drive was created (RFC 3339 date-time).
     */
    createdTime?: string | null;
    /**
     * Whether the shared drive is hidden from default view.
     */
    hidden?: boolean | null;
    /**
     * Output only. The ID of this shared drive which is also the ID of the top level folder of this shared drive.
     */
    id?: string | null;
    /**
     * Output only. Identifies what kind of resource this is. Value: the fixed string `"drive#drive"`.
     */
    kind?: string | null;
    /**
     * The name of this shared drive.
     */
    name?: string | null;
    /**
     * Output only. The organizational unit of this shared drive. This field is only populated on `drives.list` responses when the `useDomainAdminAccess` parameter is set to `true`.
     */
    orgUnitId?: string | null;
    /**
     * A set of restrictions that apply to this shared drive or items inside this shared drive.
     */
    restrictions?: {
        adminManagedRestrictions?: boolean;
        copyRequiresWriterPermission?: boolean;
        domainUsersOnly?: boolean;
        driveMembersOnly?: boolean;
        sharingFoldersRequiresOrganizerPermission?: boolean;
    } | null;
    /**
     * The ID of the theme from which the background image and color will be set. The set of possible `driveThemes` can be retrieved from a `drive.about.get` response. When not specified on a `drive.drives.create` request, a random theme is chosen from which the background image and color are set. This is a write-only field; it can only be set on requests that don't set `colorRgb` or `backgroundImageFile`.
     */
    themeId?: string | null;
}


export interface Schema$File {
    /**
     * A collection of arbitrary key-value pairs which are private to the requesting app.
     * Entries with null values are cleared in update and copy requests. These properties can only be retrieved using an authenticated request. An authenticated request uses an access token obtained with a OAuth 2 client ID. You cannot use an API key to retrieve private properties.
     */
    appProperties?: { [key: string]: string } | null;
    /**
     * Output only. Capabilities the current user has on this file. Each capability corresponds to a fine-grained action that a user may take.
     */
    capabilities?: {
        canAcceptOwnership?: boolean;
        canAddChildren?: boolean;
        canAddFolderFromAnotherDrive?: boolean;
        canAddMyDriveParent?: boolean;
        canChangeCopyRequiresWriterPermission?: boolean;
        canChangeSecurityUpdateEnabled?: boolean;
        canChangeViewersCanCopyContent?: boolean;
        canComment?: boolean;
        canCopy?: boolean;
        canDelete?: boolean;
        canDeleteChildren?: boolean;
        canDownload?: boolean;
        canEdit?: boolean;
        canListChildren?: boolean;
        canModifyContent?: boolean;
        canModifyContentRestriction?: boolean;
        canModifyEditorContentRestriction?: boolean;
        canModifyLabels?: boolean;
        canModifyOwnerContentRestriction?: boolean;
        canMoveChildrenOutOfDrive?: boolean;
        canMoveChildrenOutOfTeamDrive?: boolean;
        canMoveChildrenWithinDrive?: boolean;
        canMoveChildrenWithinTeamDrive?: boolean;
        canMoveItemIntoTeamDrive?: boolean;
        canMoveItemOutOfDrive?: boolean;
        canMoveItemOutOfTeamDrive?: boolean;
        canMoveItemWithinDrive?: boolean;
        canMoveItemWithinTeamDrive?: boolean;
        canMoveTeamDriveItem?: boolean;
        canReadDrive?: boolean;
        canReadLabels?: boolean;
        canReadRevisions?: boolean;
        canReadTeamDrive?: boolean;
        canRemoveChildren?: boolean;
        canRemoveContentRestriction?: boolean;
        canRemoveMyDriveParent?: boolean;
        canRename?: boolean;
        canShare?: boolean;
        canTrash?: boolean;
        canTrashChildren?: boolean;
        canUntrash?: boolean;
    } | null;
    /**
     * Additional information about the content of the file. These fields are never populated in responses.
     */
    contentHints?: {
        indexableText?: string;
        thumbnail?: { image?: string; mimeType?: string };
    } | null;
    /**
     * Restrictions for accessing the content of the file. Only populated if such a restriction exists.
     */
    contentRestrictions?: Schema$ContentRestriction[];
    /**
     * Whether the options to copy, print, or download this file, should be disabled for readers and commenters.
     */
    copyRequiresWriterPermission?: boolean | null;
    /**
     * The time at which the file was created (RFC 3339 date-time).
     */
    createdTime?: string | null;
    /**
     * A short description of the file.
     */
    description?: string | null;
    /**
     * Output only. ID of the shared drive the file resides in. Only populated for items in shared drives.
     */
    driveId?: string | null;
    /**
     * Output only. Whether the file has been explicitly trashed, as opposed to recursively trashed from a parent folder.
     */
    explicitlyTrashed?: boolean | null;
    /**
     * Output only. Links for exporting Docs Editors files to specific formats.
     */
    exportLinks?: { [key: string]: string } | null;
    /**
     * Output only. The final component of `fullFileExtension`. This is only available for files with binary content in Google Drive.
     */
    fileExtension?: string | null;
    /**
     * The color for a folder or a shortcut to a folder as an RGB hex string. The supported colors are published in the `folderColorPalette` field of the About resource. If an unsupported color is specified, the closest color in the palette is used instead.
     */
    folderColorRgb?: string | null;
    /**
     * Output only. The full file extension extracted from the `name` field. May contain multiple concatenated extensions, such as "tar.gz". This is only available for files with binary content in Google Drive. This is automatically updated when the `name` field changes, however it is not cleared if the new name does not contain a valid extension.
     */
    fullFileExtension?: string | null;
    /**
     * Output only. Whether there are permissions directly on this file. This field is only populated for items in shared drives.
     */
    hasAugmentedPermissions?: boolean | null;
    /**
     * Output only. Whether this file has a thumbnail. This does not indicate whether the requesting app has access to the thumbnail. To check access, look for the presence of the thumbnailLink field.
     */
    hasThumbnail?: boolean | null;
    /**
     * Output only. The ID of the file's head revision. This is currently only available for files with binary content in Google Drive.
     */
    headRevisionId?: string | null;
    /**
     * Output only. A static, unauthenticated link to the file's icon.
     */
    iconLink?: string | null;
    /**
     * The ID of the file.
     */
    id?: string | null;
    /**
     * Output only. Additional metadata about image media, if available.
     */
    imageMediaMetadata?: {
        aperture?: number;
        cameraMake?: string;
        cameraModel?: string;
        colorSpace?: string;
        exposureBias?: number;
        exposureMode?: string;
        exposureTime?: number;
        flashUsed?: boolean;
        focalLength?: number;
        height?: number;
        isoSpeed?: number;
        lens?: string;
        location?: { altitude?: number; latitude?: number; longitude?: number };
        maxApertureValue?: number;
        meteringMode?: string;
        rotation?: number;
        sensor?: string;
        subjectDistance?: number;
        time?: string;
        whiteBalance?: string;
        width?: number;
    } | null;
    /**
     * Output only. Whether the file was created or opened by the requesting app.
     */
    isAppAuthorized?: boolean | null;
    /**
     * Output only. Identifies what kind of resource this is. Value: the fixed string `"drive#file"`.
     */
    kind?: string | null;
    /**
     * Output only. An overview of the labels on the file.
     */
    labelInfo?: { labels?: Schema$Label[] } | null;
    /**
     * Output only. The last user to modify the file.
     */
    lastModifyingUser?: Schema$User;
    /**
     * Contains details about the link URLs that clients are using to refer to this item.
     */
    linkShareMetadata?: {
        securityUpdateEligible?: boolean;
        securityUpdateEnabled?: boolean;
    } | null;
    /**
     * Output only. The MD5 checksum for the content of the file. This is only applicable to files with binary content in Google Drive.
     */
    md5Checksum?: string | null;
    /**
     * The MIME type of the file. Google Drive attempts to automatically detect an appropriate value from uploaded content, if no value is provided. The value cannot be changed unless a new revision is uploaded. If a file is created with a Google Doc MIME type, the uploaded content is imported, if possible. The supported import formats are published in the About resource.
     */
    mimeType?: string | null;
    /**
     * Output only. Whether the file has been modified by this user.
     */
    modifiedByMe?: boolean | null;
    /**
     * The last time the file was modified by the user (RFC 3339 date-time).
     */
    modifiedByMeTime?: string | null;
    /**
     * he last time the file was modified by anyone (RFC 3339 date-time). Note that setting modifiedTime will also update modifiedByMeTime for the user.
     */
    modifiedTime?: string | null;
    /**
     * The name of the file. This is not necessarily unique within a folder. Note that for immutable items such as the top level folders of shared drives, My Drive root folder, and Application Data folder the name is constant.
     */
    name?: string | null;
    /**
     * The original filename of the uploaded content if available, or else the original value of the `name` field. This is only available for files with binary content in Google Drive.
     */
    originalFilename?: string | null;
    /**
     * Output only. Whether the user owns the file. Not populated for items in shared drives.
     */
    ownedByMe?: boolean | null;
    /**
     * Output only. The owner of this file. Only certain legacy files may have more than one owner. This field isn't populated for items in shared drives.
     */
    owners?: Schema$User[];
    /**
     * The IDs of the parent folders which contain the file. If not specified as part of a create request, the file is placed directly in the user's My Drive folder. If not specified as part of a copy request, the file inherits any discoverable parents of the source file. Update requests must use the `addParents` and `removeParents` parameters to modify the parents list.
     */
    parents?: string[] | null;
    /**
     * Output only. List of permission IDs for users with access to this file.
     */
    permissionIds?: string[] | null;
    /**
     * Output only. The full list of permissions for the file. This is only available if the requesting user can share the file. Not populated for items in shared drives.
     */
    permissions?: Schema$Permission[];
    /**
     * A collection of arbitrary key-value pairs which are visible to all apps.
     * Entries with null values are cleared in update and copy requests.
     */
    properties?: { [key: string]: string } | null;
    /**
     * Output only. The number of storage quota bytes used by the file. This includes the head revision as well as previous revisions with `keepForever` enabled.
     */
    quotaBytesUsed?: string | null;
    /**
     * Output only. A key needed to access the item via a shared link.
     */
    resourceKey?: string | null;
    /**
     * Output only. The SHA1 checksum associated with this file, if available. This field is only populated for files with content stored in Google Drive; it is not populated for Docs Editors or shortcut files.
     */
    sha1Checksum?: string | null;
    /**
     * Output only. The SHA256 checksum associated with this file, if available. This field is only populated for files with content stored in Google Drive; it is not populated for Docs Editors or shortcut files.
     */
    sha256Checksum?: string | null;
    /**
     * Output only. Whether the file has been shared. Not populated for items in shared drives.
     */
    shared?: boolean | null;
    /**
     * The time at which the file was shared with the user, if applicable (RFC 3339 date-time).
     */
    sharedWithMeTime?: string | null;
    /**
     * Output only. The user who shared the file with the requesting user, if applicable.
     */
    sharingUser?: Schema$User;
    /**
     * Shortcut file details. Only populated for shortcut files, which have the mimeType field set to `application/vnd.google-apps.shortcut`.
     */
    shortcutDetails?: {
        targetId?: string;
        targetMimeType?: string;
        targetResourceKey?: string;
    } | null;
    /**
     * Output only. Size in bytes of blobs and first party editor files. Won't be populated for files that have no size, like shortcuts and folders.
     */
    size?: string | null;
    /**
     * Output only. The list of spaces which contain the file. The currently supported values are 'drive', 'appDataFolder' and 'photos'.
     */
    spaces?: string[] | null;
    /**
     * Whether the user has starred the file.
     */
    starred?: boolean | null;
    /**
     * Deprecated: Output only. Use `driveId` instead.
     */
    teamDriveId?: string | null;
    /**
     * Output only. A short-lived link to the file's thumbnail, if available. Typically lasts on the order of hours. Only populated when the requesting app can access the file's content. If the file isn't shared publicly, the URL returned in `Files.thumbnailLink` must be fetched using a credentialed request.
     */
    thumbnailLink?: string | null;
    /**
     * Output only. The thumbnail version for use in thumbnail cache invalidation.
     */
    thumbnailVersion?: string | null;
    /**
     * Whether the file has been trashed, either explicitly or from a trashed parent folder. Only the owner may trash a file, and other users cannot see files in the owner's trash.
     */
    trashed?: boolean | null;
    /**
     * The time that the item was trashed (RFC 3339 date-time). Only populated for items in shared drives.
     */
    trashedTime?: string | null;
    /**
     * Output only. If the file has been explicitly trashed, the user who trashed it. Only populated for items in shared drives.
     */
    trashingUser?: Schema$User;
    /**
     * Output only. A monotonically increasing version number for the file. This reflects every change made to the file on the server, even those not visible to the user.
     */
    version?: string | null;
    /**
     * Output only. Additional metadata about video media. This may not be available immediately upon upload.
     */
    videoMediaMetadata?: {
        durationMillis?: string;
        height?: number;
        width?: number;
    } | null;
    /**
     * Output only. Whether the file has been viewed by this user.
     */
    viewedByMe?: boolean | null;
    /**
     * The last time the file was viewed by the user (RFC 3339 date-time).
     */
    viewedByMeTime?: string | null;
    /**
     * Deprecated: Use `copyRequiresWriterPermission` instead.
     */
    viewersCanCopyContent?: boolean | null;
    /**
     * Output only. A link for downloading the content of the file in a browser. This is only available for files with binary content in Google Drive.
     */
    webContentLink?: string | null;
    /**
     * Output only. A link for opening the file in a relevant Google editor or viewer in a browser.
     */
    webViewLink?: string | null;
    /**
     * Whether users with only `writer` permission can modify the file's permissions. Not populated for items in shared drives.
     */
    writersCanShare?: boolean | null;
}
