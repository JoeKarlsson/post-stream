// One keyed element per label: Chrome's page translation swaps bare text nodes for <font>, so React
// would update a detached text node (or remove one it no longer finds) when the count changes.
const CommentCount = ({ numOfComments }: { numOfComments: number }) => {
  const label =
    numOfComments === 0 ? "no comments" : numOfComments === 1 ? "1 comment" : `${numOfComments} comments`;
  return <span key={label}>{label}</span>;
};

export default CommentCount;
