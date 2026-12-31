// What each service is meant to do. None is available yet, so these describe
// the plan and never offer an action.

export function LostAndFoundPreview() {
  return (
    <>
      <div className="mt-6 grid gap-6 md:grid-cols-2 md:gap-0">
        <div className="md:border-r md:border-roomera-border md:pr-10">
          <h5 className="text-lg font-bold text-charcoal">If you’ve lost something</h5>
          <p className="mt-1 max-w-md leading-7 text-muted">
            Check what’s been handed in, or describe your item and where you last had it.
          </p>
        </div>
        <div className="md:pl-10">
          <h5 className="text-lg font-bold text-charcoal">If you’ve found something</h5>
          <p className="mt-1 max-w-md leading-7 text-muted">
            Share what it is and where it turned up, so its owner has a way to claim it.
          </p>
        </div>
      </div>
      <p className="mt-6 max-w-2xl leading-7 text-charcoal">
        This is planned for Roomera, but it isn’t open yet.
      </p>
    </>
  )
}

export function LaundryPreview() {
  return (
    <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-14">
      <p className="max-w-md text-lg leading-8 text-muted">
        The plan is one place for hostel residents to see the laundry service
        on offer, so wash day fits around lectures.
      </p>
      <div>
        <p className="font-bold text-charcoal">What you can do today</p>
        <p className="mt-1 max-w-md leading-7 text-muted">
          Set your laundry preference in your Roomera profile: you need it, you
          don’t, or you don’t mind. The service itself isn’t available yet.
        </p>
      </div>
    </div>
  )
}

export function FoodPreview() {
  return (
    <>
      <ul className="mt-6 grid grid-cols-2 border-l border-t border-roomera-border md:grid-cols-4">
        {['Breakfast', 'Lunch', 'Snacks', 'Dinner'].map((meal) => (
          <li
            key={meal}
            className="border-b border-r border-roomera-border px-4 py-5 text-lg font-bold text-charcoal lg:px-6 lg:text-xl"
          >
            {meal}
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-2xl leading-7 text-muted">
        We’d like mess and meal information to sit alongside the rest of your
        hostel life. Menus and meal plans aren’t on Roomera yet, but your
        profile already lets you say whether you need a mess.
      </p>
    </>
  )
}
